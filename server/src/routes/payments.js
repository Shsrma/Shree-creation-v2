import express from 'express';
import Payment from '../models/Payment.js';
import Order from '../models/Order.js';
import OrderActivity from '../models/OrderActivity.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId, validate } from '../middleware/validate.js';

const router = express.Router();

// @route   GET /api/payments
// @desc    Get all payments
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { status, order: orderId, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (orderId) filter.order = orderId;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Payment.countDocuments(filter);
    const payments = await Payment.find(filter)
      .populate('order', 'orderNumber customer totalAmount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true, count: payments.length, total,
      page: Number(page), pages: Math.ceil(total / Number(limit)),
      data: payments,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/payments/:id
// @desc    Get single payment
// @access  Private
router.get('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('order');
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/payments
// @desc    Record a payment
// @access  Private
router.post('/', protect, async (req, res, next) => {
  try {
    const payment = await Payment.create(req.body);

    // Update the order's amountPaid
    if (payment.status === 'successful' && payment.order) {
      const order = await Order.findById(payment.order);
      if (order) {
        order.amountPaid = (order.amountPaid || 0) + payment.amount;
        await order.save(); // pre-save recalculates remainingBalance and paymentStatus

        await OrderActivity.create({
          order: order._id,
          action: 'Payment Recorded',
          details: `Payment of ₹${payment.amount} recorded via ${payment.paymentMethod}. Payment ID: ${payment.paymentId}`,
          performedBy: req.admin._id,
        });
      }
    }

    res.status(201).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/payments/:id
// @desc    Update payment
// @access  Private
router.put('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

export default router;
