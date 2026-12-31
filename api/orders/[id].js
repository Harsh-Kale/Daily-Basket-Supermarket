import mongoose from 'mongoose';
import { connectDB } from '../_lib/db.js';
import { Order } from '../_lib/models/Order.js';
import { requireAdmin, requireAuth } from '../_lib/auth.js';
import { formatZodError, handleMethodNotAllowed, sendError } from '../_lib/http.js';
import { updateOrderStatusSchema } from '../_lib/validation.js';

export default async function handler(req, res) {
  const id = req.query?.id;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return sendError(res, 400, 'Valid order ID is required.');
  }

  try {
    await connectDB();

    if (req.method === 'GET') {
      const authUser = requireAuth(req, res);
      if (!authUser) return;

      const order = await Order.findById(id).populate('userId', 'name email phone').lean();
      if (!order) return sendError(res, 404, 'Order not found.');

      const ownerId = String(order.userId?._id || order.userId);
      if (authUser.role !== 'admin' && ownerId !== authUser.sub) {
        return sendError(res, 403, 'Forbidden: You cannot view another customer order.');
      }

      return res.status(200).json({ order });
    }

    if (req.method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const parsed = updateOrderStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Validation failed',
          issues: formatZodError(parsed.error),
        });
      }

      const updates = { orderStatus: parsed.data.orderStatus };
      if (parsed.data.paymentStatus) {
        updates.paymentStatus = parsed.data.paymentStatus;
      } else if (parsed.data.orderStatus === 'Delivered') {
        updates.paymentStatus = 'Paid';
      }

      const updated = await Order.findByIdAndUpdate(id, { $set: updates }, { new: true })
        .populate('userId', 'name email phone')
        .lean();

      if (!updated) return sendError(res, 404, 'Order not found.');
      return res.status(200).json({ order: updated });
    }

    return handleMethodNotAllowed(res, ['GET', 'PATCH']);
  } catch (err) {
    console.error('Order detail API error:', err);
    return sendError(res, 500, 'Failed to process order request.');
  }
}
