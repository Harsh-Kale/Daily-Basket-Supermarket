import crypto from 'node:crypto';
import { connectDB } from '../_lib/db.js';
import { Order } from '../_lib/models/Order.js';
import { Product } from '../_lib/models/Product.js';
import { requireAuth } from '../_lib/auth.js';
import { formatZodError, handleMethodNotAllowed, sendError } from '../_lib/http.js';
import {
  calculateOrderTotals,
  getEffectivePrice,
  roundCurrency,
  validateStockAvailability,
} from '../_lib/pricing.js';
import { ensureSeeded } from '../_lib/seedData.js';
import { createOrderSchema } from '../_lib/validation.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    if (process.env.NODE_ENV !== 'production') {
      await ensureSeeded();
    }

    const authUser = requireAuth(req, res);
    if (!authUser) return;

    if (req.method === 'GET') {
      const isAdmin = authUser.role === 'admin' && req.query?.scope === 'all';
      const filter = isAdmin ? {} : { userId: authUser.sub };

      const orders = await Order.find(filter)
        .populate('userId', 'name email phone')
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({ orders });
    }

    if (req.method === 'POST') {
      const parsed = createOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Invalid order data',
          issues: formatZodError(parsed.error),
        });
      }

      const { items, deliveryAddress, paymentMethod, notes } = parsed.data;

      // Aggregate duplicate productId entries in request
      const mergedQuantities = new Map();
      for (const item of items) {
        mergedQuantities.set(
          item.productId,
          (mergedQuantities.get(item.productId) || 0) + item.quantity
        );
      }

      const productIds = Array.from(mergedQuantities.keys());
      const dbProducts = await Product.find({ _id: { $in: productIds } });
      const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

      // Validate all items exist and have sufficient stock before modifying stock
      const orderItems = [];
      for (const [productId, quantity] of mergedQuantities.entries()) {
        const product = productMap.get(productId);
        if (!product) {
          return sendError(res, 404, `Product ${productId} was not found.`);
        }
        const stockCheck = validateStockAvailability(product, quantity);
        if (!stockCheck.valid) {
          return sendError(res, 400, stockCheck.reason);
        }

        const unitPrice = getEffectivePrice(product);
        const lineTotal = roundCurrency(unitPrice * quantity);
        orderItems.push({
          productId: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images[0],
          unitPrice,
          quantity,
          lineTotal,
        });
      }

      // Atomically decrement stock for each item; rollback if any concurrent request beat us
      const decremented = [];
      try {
        for (const item of orderItems) {
          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: item.productId,
              isAvailable: true,
              stock: { $gte: item.quantity },
            },
            {
              $inc: { stock: -item.quantity, soldCount: item.quantity },
            },
            { new: true }
          );

          if (!updatedProduct) {
            throw new Error(`Insufficient stock for ${item.name}`);
          }

          if (updatedProduct.stock === 0) {
            updatedProduct.isAvailable = false;
            await updatedProduct.save();
          }
          decremented.push({ productId: item.productId, quantity: item.quantity });
        }
      } catch (stockErr) {
        // Rollback already-decremented items
        for (const dec of decremented) {
          await Product.updateOne(
            { _id: dec.productId },
            { $inc: { stock: dec.quantity, soldCount: -dec.quantity }, $set: { isAvailable: true } }
          );
        }
        return sendError(res, 409, stockErr.message || 'Stock changed during checkout.');
      }

      const totals = calculateOrderTotals(orderItems);
      const orderNumber = `DB-${Date.now().toString(36).toUpperCase()}-${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;

      const order = await Order.create({
        orderNumber,
        userId: authUser.sub,
        items: orderItems,
        deliveryAddress,
        subtotal: totals.subtotal,
        deliveryCharge: totals.deliveryCharge,
        totalAmount: totals.totalAmount,
        paymentMethod,
        paymentStatus: 'Pending',
        orderStatus: 'Pending',
        notes: notes || '',
      });

      return res.status(201).json({ order });
    }

    return handleMethodNotAllowed(res, ['GET', 'POST']);
  } catch (err) {
    console.error('Orders API error:', err);
    return sendError(res, 500, 'Failed to process order request.');
  }
}
