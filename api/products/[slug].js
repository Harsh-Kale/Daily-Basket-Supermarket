import mongoose from 'mongoose';
import { connectDB } from '../_lib/db.js';
import { Category } from '../_lib/models/Category.js';
import { Product } from '../_lib/models/Product.js';
import { requireAdmin } from '../_lib/auth.js';
import { formatZodError, handleMethodNotAllowed, sendError } from '../_lib/http.js';
import { ensureSeeded } from '../_lib/seedData.js';
import { productSchema, slugify } from '../_lib/validation.js';

async function findProductBySlugOrId(slugOrId) {
  if (mongoose.Types.ObjectId.isValid(slugOrId)) {
    const byId = await Product.findById(slugOrId).populate('category', 'name slug');
    if (byId) return byId;
  }
  return Product.findOne({ slug: String(slugOrId).toLowerCase() }).populate(
    'category',
    'name slug'
  );
}

export default async function handler(req, res) {
  const slugOrId = req.query?.slug;
  if (!slugOrId) {
    return sendError(res, 400, 'Product identifier is required.');
  }

  try {
    await connectDB();
    if (process.env.NODE_ENV !== 'production') {
      await ensureSeeded();
    }

    if (req.method === 'GET') {
      const product = await findProductBySlugOrId(slugOrId);
      if (!product) {
        return sendError(res, 404, 'Product not found.');
      }

      const related = await Product.find({
        categorySlug: product.categorySlug,
        _id: { $ne: product._id },
        isAvailable: true,
      })
        .limit(4)
        .lean();

      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      return res.status(200).json({ product, related });
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const product = await findProductBySlugOrId(slugOrId);
      if (!product) return sendError(res, 404, 'Product not found.');

      const partialSchema = productSchema.partial();
      const parsed = partialSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const data = parsed.data;
      if (data.name !== undefined) product.name = data.name;
      if (data.slug !== undefined) product.slug = slugify(data.slug);
      if (data.description !== undefined) product.description = data.description;
      if (data.price !== undefined) product.price = data.price;
      if (data.discountPrice !== undefined) product.discountPrice = data.discountPrice;
      if (data.images !== undefined) product.images = data.images;
      if (data.stock !== undefined) product.stock = data.stock;
      if (data.isAvailable !== undefined) product.isAvailable = data.isAvailable;
      if (data.isFeatured !== undefined) product.isFeatured = data.isFeatured;
      if (data.isBestSeller !== undefined) product.isBestSeller = data.isBestSeller;
      if (data.unit !== undefined) product.unit = data.unit;

      if (data.category !== undefined) {
        const categoryDoc = await Category.findOne({
          $or: [
            { slug: data.category.toLowerCase() },
            ...(mongoose.Types.ObjectId.isValid(data.category) ? [{ _id: data.category }] : []),
          ],
        });
        if (!categoryDoc) return sendError(res, 400, 'Invalid category.');
        product.category = categoryDoc._id;
        product.categorySlug = categoryDoc.slug;
      }

      await product.save();
      return res.status(200).json({ product });
    }

    if (req.method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const product = await findProductBySlugOrId(slugOrId);
      if (!product) return sendError(res, 404, 'Product not found.');

      await Product.deleteOne({ _id: product._id });
      return res.status(200).json({ message: 'Product deleted successfully.' });
    }

    return handleMethodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
  } catch (err) {
    console.error('Product detail API error:', err);
    return sendError(res, 500, 'Failed to process product request.');
  }
}
