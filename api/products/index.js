import { connectDB } from '../_lib/db.js';
import { Category } from '../_lib/models/Category.js';
import { Product } from '../_lib/models/Product.js';
import { requireAdmin } from '../_lib/auth.js';
import { formatZodError, handleMethodNotAllowed, sendError } from '../_lib/http.js';
import { ensureSeeded } from '../_lib/seedData.js';
import { productSchema, slugify } from '../_lib/validation.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    if (process.env.NODE_ENV !== 'production') {
      await ensureSeeded();
    }

    if (req.method === 'GET') {
      const {
        search = '',
        category = '',
        minPrice,
        maxPrice,
        sort = 'popular',
        featured,
        bestSeller,
        offers,
        inStock,
        page = '1',
        limit = '12',
      } = req.query || {};

      const filter = {};

      if (search && String(search).trim()) {
        const safeRegex = String(search)
          .trim()
          .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = [
          { name: { $regex: safeRegex, $options: 'i' } },
          { description: { $regex: safeRegex, $options: 'i' } },
        ];
      }

      if (category && category !== 'all') {
        filter.categorySlug = String(category).toLowerCase();
      }

      if (minPrice !== undefined && minPrice !== '') {
        filter.price = { ...filter.price, $gte: Number(minPrice) };
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        filter.price = { ...filter.price, $lte: Number(maxPrice) };
      }

      if (featured === 'true') filter.isFeatured = true;
      if (bestSeller === 'true') filter.isBestSeller = true;
      if (offers === 'true') filter.discountPrice = { $ne: null, $gt: 0 };
      if (inStock === 'true') {
        filter.isAvailable = true;
        filter.stock = { $gt: 0 };
      }

      let sortSpec = { soldCount: -1, createdAt: -1 };
      if (sort === 'price-asc') sortSpec = { price: 1 };
      else if (sort === 'price-desc') sortSpec = { price: -1 };
      else if (sort === 'newest') sortSpec = { createdAt: -1 };
      else if (sort === 'name-asc') sortSpec = { name: 1 };

      const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
      const limitNum = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 12));
      const skip = (pageNum - 1) * limitNum;

      const [products, total] = await Promise.all([
        Product.find(filter)
          .populate('category', 'name slug')
          .sort(sortSpec)
          .skip(skip)
          .limit(limitNum)
          .lean(),
        Product.countDocuments(filter),
      ]);

      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
      return res.status(200).json({
        products,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.max(1, Math.ceil(total / limitNum)),
        },
      });
    }

    if (req.method === 'POST') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const parsed = productSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const data = parsed.data;
      const slug = data.slug || slugify(data.name);

      const categoryDoc = await Category.findOne({
        $or: [
          { slug: data.category.toLowerCase() },
          ...(data.category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: data.category }] : []),
        ],
      });

      if (!categoryDoc) {
        return sendError(res, 400, 'Invalid category selected.');
      }

      const existingSlug = await Product.findOne({ slug });
      if (existingSlug) {
        return sendError(res, 409, 'A product with this slug already exists.');
      }

      const created = await Product.create({
        name: data.name,
        slug,
        description: data.description,
        category: categoryDoc._id,
        categorySlug: categoryDoc.slug,
        price: data.price,
        discountPrice: data.discountPrice || null,
        images: data.images,
        stock: data.stock,
        isAvailable: data.isAvailable ?? data.stock > 0,
        isFeatured: data.isFeatured ?? false,
        isBestSeller: data.isBestSeller ?? false,
        unit: data.unit || 'each',
      });

      return res.status(201).json({ product: created });
    }

    return handleMethodNotAllowed(res, ['GET', 'POST']);
  } catch (err) {
    console.error('Products API error:', err);
    return sendError(res, 500, 'Failed to process products request.');
  }
}
