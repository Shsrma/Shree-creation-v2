import express from 'express';
import Order from '../models/Order.js';
import Enquiry from '../models/Enquiry.js';
import Customer from '../models/Customer.js';
import Payment from '../models/Payment.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/dashboard
// @desc    Get dashboard statistics from MongoDB
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      totalOrders,
      monthlyOrders,
      todayOrders,
      pendingOrders,
      completedOrders,
      totalEnquiries,
      newEnquiries,
      pendingEnquiries,
      totalCustomers,
      totalProducts,
      activeProducts,
      totalCategories,
      revenueResult,
      monthlyRevenueResult,
      paymentsReceivedResult,
      pendingPayments,
      recentOrders,
      recentEnquiries,
      orderStatusCounts,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Order.countDocuments({ createdAt: { $gte: startOfDay } }),
      Order.countDocuments({
        orderStatus: {
          $in: [
            'enquiry_received',
            'quotation_sent',
            'confirmed',
            'advance_payment_received',
            'in_production',
            'ready_dispatch',
            'shipped',
          ],
        },
      }),
      Order.countDocuments({ orderStatus: 'delivered' }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'new' }),
      Enquiry.countDocuments({ status: { $in: ['new', 'contacted', 'reviewed', 'quoted'] } }),
      Customer.countDocuments(),
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Category.countDocuments({ isActive: true }),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['paid', 'partial'] } } },
        { $group: { _id: null, total: { $sum: '$amountPaid' } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfMonth }, paymentStatus: { $in: ['paid', 'partial'] } } },
        { $group: { _id: null, total: { $sum: '$amountPaid' } } },
      ]),
      Payment.aggregate([
        { $match: { status: 'successful' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Order.aggregate([
        { $match: { paymentStatus: { $in: ['unpaid', 'partial'] } } },
        { $group: { _id: null, total: { $sum: '$remainingBalance' } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).lean(),
      Enquiry.find().sort({ createdAt: -1 }).limit(5).populate('category', 'name').lean(),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalOrders,
          monthlyOrders,
          todayOrders,
          pendingOrders,
          completedOrders,
          totalEnquiries,
          newEnquiries,
          pendingEnquiries,
          totalCustomers,
          totalProducts,
          activeProducts,
          totalCategories,
          totalRevenue: revenueResult[0]?.total || 0,
          monthlyRevenue: monthlyRevenueResult[0]?.total || 0,
          paymentsReceived: paymentsReceivedResult[0]?.total || 0,
          pendingPayments: pendingPayments[0]?.total || 0,
        },
        orderStatusBreakdown: orderStatusCounts.reduce((acc, cur) => {
          acc[cur._id] = cur.count;
          return acc;
        }, {}),
        recentOrders,
        recentEnquiries,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
