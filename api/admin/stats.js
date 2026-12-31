import { connectDB } from '../_lib/db.js';
import { Category } from '../_lib/models/Category.js';
import { Order } from '../_lib/models/Order.js';
import { Product } from '../_lib/models/Product.js';
import { Store } from '../_lib/models/Store.js';
import { User } from '../_lib/models/User.js';
import { requireAdmin } from '../_lib/auth.js';
import { handleMethodNotAllowed, sendError } from '../_lib/http.js';
import { roundCurrency } from '../_lib/pricing.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return handleMethodNotAllowed(res, ['GET']);
  }

  try {
    await connectDB();
    const admin = requireAdmin(req, res);
    if (!admin) return;

    const [
      totalProducts,
      lowStockProducts,
      totalCategories,
      totalStores,
      totalCustomers,
      orders,
      customers,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ stock: { $lte: 10 } }),
      Category.countDocuments(),
      Store.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.find().select('totalAmount orderStatus createdAt').lean(),
      User.find({ role: 'customer' })
        .select('name email phone createdAt addresses')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
    ]);

    const totalOrders = orders.length;
    const totalSales = roundCurrency(
      orders
        .filter((o) => o.orderStatus !== 'Cancelled')
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0)
    );

    return res.status(200).json({
      stats: {
        totalProducts,
        lowStockProducts,
        totalCategories,
        totalStores,
        totalCustomers,
        totalOrders,
        totalSales,
      },
      customers,
    });
  } catch (err) {
    console.error('Admin stats API error:', err);
    return sendError(res, 500, 'Failed to load admin statistics.');
  }
}
