import { connectDB } from '../_lib/db.js';
import { Store } from '../_lib/models/Store.js';
import { requireAdmin } from '../_lib/auth.js';
import { formatZodError, handleMethodNotAllowed, sendError } from '../_lib/http.js';
import { ensureSeeded } from '../_lib/seedData.js';
import { storeSchema } from '../_lib/validation.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    if (process.env.NODE_ENV !== 'production') {
      await ensureSeeded();
    }

    if (req.method === 'GET') {
      const stores = await Store.find().sort({ name: 1 }).lean();
      res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
      return res.status(200).json({ stores });
    }

    if (req.method === 'POST') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const parsed = storeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const store = await Store.create(parsed.data);
      return res.status(201).json({ store });
    }

    if (req.method === 'PUT') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const { id } = req.query || {};
      if (!id) return sendError(res, 400, 'Store id is required.');

      const parsed = storeSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const updated = await Store.findByIdAndUpdate(id, { $set: parsed.data }, { new: true });
      if (!updated) return sendError(res, 404, 'Store not found.');
      return res.status(200).json({ store: updated });
    }

    if (req.method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const { id } = req.query || {};
      if (!id) return sendError(res, 400, 'Store id is required.');
      await Store.deleteOne({ _id: id });
      return res.status(200).json({ message: 'Store deleted.' });
    }

    return handleMethodNotAllowed(res, ['GET', 'POST', 'PUT', 'DELETE']);
  } catch (err) {
    console.error('Stores API error:', err);
    return sendError(res, 500, 'Failed to process stores request.');
  }
}
