import express from 'express';
import Payment from '../models/Payment.js';
import Order from '../models/Order.js';
import OrderActivity from '../models/OrderActivity.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId, validate } from '../middleware/validate.js';

const router = express.Router();

/**
 * Recalculate order.amountPaid from all successful payments linked to the order
 */
const recalculateOrderPayments = async (orderId) => {
  if (!orderId) return null;
  const order = await Order.findById(orderId);
  if (!order) return null;

  const successfulPayments = await Payment.find({ order: orderId, status: 'successful' });
  const totalPaid = successfulPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  order.amountPaid = Math.round(totalPaid * 100) / 100;
  await order.save();
  return order;
};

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
      .populate('order', 'orderNumber customer totalAmount remainingBalance')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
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
    const order = await recalculateOrderPayments(payment.order);

    if (order && payment.status === 'successful') {
      await OrderActivity.create({
        order: order._id,
        action: 'Payment Recorded',
        details: `Payment of Rs. ${payment.amount} recorded via ${payment.paymentMethod}. Payment ID: ${payment.paymentId}`,
        performedBy: req.admin._id,
      });
    }

    res.status(201).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/payments/:id
// @desc    Update payment & recalculate order balance
// @access  Private
router.put('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const prevPayment = await Payment.findById(req.params.id);
    if (!prevPayment) return res.status(404).json({ success: false, message: 'Payment not found' });

    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    await recalculateOrderPayments(prevPayment.order);
    if (payment.order && String(payment.order) !== String(prevPayment.order)) {
      await recalculateOrderPayments(payment.order);
    }

    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/payments/:id
// @desc    Delete payment & recalculate order balance
// @access  Private
router.delete('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

    await recalculateOrderPayments(payment.order);
    res.status(200).json({ success: true, message: 'Payment deleted and order balance updated' });
  } catch (error) {
    next(error);
  }
});

export default router;
