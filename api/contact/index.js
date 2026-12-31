import { connectDB } from '../_lib/db.js';
import { ContactMessage } from '../_lib/models/ContactMessage.js';
import { requireAdmin } from '../_lib/auth.js';
import { formatZodError, handleMethodNotAllowed, sendError } from '../_lib/http.js';
import { checkRateLimit, getClientIp } from '../_lib/rateLimit.js';
import { contactSchema } from '../_lib/validation.js';

export default async function handler(req, res) {
  try {
    await connectDB();

    if (req.method === 'POST') {
      const ip = getClientIp(req);
      const limit = checkRateLimit(`contact:${ip}`, { maxRequests: 10, windowMs: 60_000 });
      if (!limit.allowed) {
        return sendError(res, 429, 'Too many messages sent. Please wait a minute.');
      }

      const parsed = contactSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const message = await ContactMessage.create(parsed.data);
      return res.status(201).json({
        message: 'Thank you for contacting DailyBasket. Our team will reply shortly.',
        id: String(message._id),
      });
    }

    if (req.method === 'GET') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean();
      return res.status(200).json({ messages });
    }

    return handleMethodNotAllowed(res, ['POST', 'GET']);
  } catch (err) {
    console.error('Contact API error:', err);
    return sendError(res, 500, 'Failed to process contact request.');
  }
}
