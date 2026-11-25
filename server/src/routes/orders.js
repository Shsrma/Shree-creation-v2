import express from 'express';
import Order from '../models/Order.js';
import OrderActivity from '../models/OrderActivity.js';
import Customer from '../models/Customer.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId, orderValidation, validate } from '../middleware/validate.js';

const router = express.Router();

// @route   POST /api/orders/track
// @desc    Public customer order tracking (verifies orderNumber + last 4+ digits of mobile)
// @access  Public
router.post('/track', async (req, res, next) => {
  try {
    const { orderNumber, mobileVerification } = req.body;
    if (!orderNumber || !mobileVerification) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and mobile verification digits are required',
      });
    }

    const cleanDigits = String(mobileVerification).replace(/\D/g, '');
    if (cleanDigits.length < 4) {
      return res.status(400).json({
        success: false,
        message: 'Please enter at least the last 4 digits of your mobile number',
      });
    }

    const order = await Order.findOne({ orderNumber: orderNumber.trim().toUpperCase() }).lean();
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const orderPhoneDigits = String(order.customer?.mobileNumber || '').replace(/\D/g, '');
    if (!orderPhoneDigits.endsWith(cleanDigits)) {
      return res.status(403).json({
        success: false,
        message: 'Verification failed. Mobile number does not match this order.',
      });
    }

    // Return only non-private tracking data
    res.status(200).json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        orderDate: order.createdAt,
        lastUpdated: order.updatedAt,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        expectedDeliveryDate: order.expectedDeliveryDate,
        products: (order.items || []).map((item) => ({
          productName: item.productName,
          quantity: item.quantity,
          specifications: item.specifications,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders
// @desc    Get all orders
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { status, paymentStatus, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (status) filter.orderStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
        { 'customer.mobileNumber': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true, count: orders.length, total,
      page: Number(page), pages: Math.ceil(total / Number(limit)),
      data: orders,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order with activity
// @access  Private
router.get('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('enquiryRef')
      .populate('items.product', 'name nameHi slug');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const activities = await OrderActivity.find({ order: order._id })
      .populate('performedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: { order, activities } });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/orders
// @desc    Create order
// @access  Private
router.post('/', protect, orderValidation, validate, async (req, res, next) => {
  try {
    const order = await Order.create(req.body);

    // Create or update customer record
    let customer = await Customer.findOne({ mobileNumber: order.customer.mobileNumber });
    if (!customer) {
      customer = await Customer.create({
        name: order.customer.name,
        mobileNumber: order.customer.mobileNumber,
        email: order.customer.email,
        billingAddress: order.billingAddress,
        deliveryAddress: order.deliveryAddress,
      });
    }
    customer.orders.push(order._id);
    await customer.save();

    // Log activity
    await OrderActivity.create({
      order: order._id,
      action: 'Order Created',
      details: `Order ${order.orderNumber} created`,
      performedBy: req.admin._id,
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/orders/:id
// @desc    Update order
// @access  Private
router.put('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const previousOrder = await Order.findById(req.params.id);
    if (!previousOrder) return res.status(404).json({ success: false, message: 'Order not found' });

    Object.assign(previousOrder, req.body);
    await previousOrder.save();

    // Log status change activity
    if (req.body.orderStatus && req.body.orderStatus !== previousOrder.orderStatus) {
      await OrderActivity.create({
        order: previousOrder._id,
        action: 'Status Changed',
        details: `Status changed to ${req.body.orderStatus}`,
        performedBy: req.admin._id,
      });
    }

    res.status(200).json({ success: true, data: previousOrder });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/orders/:id/status
// @desc    Update order status
// @access  Private
router.patch('/:id/status', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const prevStatus = order.orderStatus;
    order.orderStatus = orderStatus;
    await order.save();

    await OrderActivity.create({
      order: order._id,
      action: 'Status Changed',
      details: `Status changed from "${prevStatus}" to "${orderStatus}"`,
      performedBy: req.admin._id,
    });

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
});

export default router;
