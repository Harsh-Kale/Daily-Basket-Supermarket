import { connectDB } from '../_lib/db.js';
import { Category } from '../_lib/models/Category.js';
import { requireAdmin } from '../_lib/auth.js';
import { formatZodError, handleMethodNotAllowed, sendError } from '../_lib/http.js';
import { ensureSeeded } from '../_lib/seedData.js';
import { categorySchema, slugify } from '../_lib/validation.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    if (process.env.NODE_ENV !== 'production') {
      await ensureSeeded();
    }

    if (req.method === 'GET') {
      const categories = await Category.find().sort({ name: 1 }).lean();
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return res.status(200).json({ categories });
    }

    if (req.method === 'POST') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const parsed = categorySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const slug = parsed.data.slug || slugify(parsed.data.name);
      const exists = await Category.findOne({ slug });
      if (exists) return sendError(res, 409, 'Category already exists.');

      const category = await Category.create({
        name: parsed.data.name,
        slug,
        description: parsed.data.description,
        image: parsed.data.image,
      });

      return res.status(201).json({ category });
    }

    if (req.method === 'PUT') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const { id } = req.query || {};
      if (!id) return sendError(res, 400, 'Category id is required.');

      const parsed = categorySchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const updated = await Category.findByIdAndUpdate(id, { $set: parsed.data }, { new: true });
      if (!updated) return sendError(res, 404, 'Category not found.');
      return res.status(200).json({ category: updated });
    }

    if (req.method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const { id } = req.query || {};
      if (!id) return sendError(res, 400, 'Category id is required.');
      await Category.deleteOne({ _id: id });
      return res.status(200).json({ message: 'Category deleted.' });
    }

    return handleMethodNotAllowed(res, ['GET', 'POST', 'PUT', 'DELETE']);
  } catch (err) {
    console.error('Categories API error:', err);
    return sendError(res, 500, 'Failed to process categories request.');
  }
}
