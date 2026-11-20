import express from 'express';
import Enquiry from '../models/Enquiry.js';
import Order from '../models/Order.js';
import OrderActivity from '../models/OrderActivity.js';
import Customer from '../models/Customer.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId, enquiryValidation, validate } from '../middleware/validate.js';

const router = express.Router();

// @route   GET /api/enquiries
// @desc    Get all enquiries
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Enquiry.countDocuments(filter);
    const enquiries = await Enquiry.find(filter)
      .populate('category', 'name nameHi')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true, count: enquiries.length, total,
      page: Number(page), pages: Math.ceil(total / Number(limit)),
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/enquiries/:id
// @desc    Get single enquiry
// @access  Private
router.get('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('category', 'name nameHi')
      .populate('convertedToOrder');
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });
    res.status(200).json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/enquiries
// @desc    Create new enquiry (public - customer facing)
// @access  Public
router.post('/', enquiryValidation, validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.create(req.body);
    res.status(201).json({ success: true, message: 'Enquiry submitted successfully', data: enquiry });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/enquiries/:id
// @desc    Update enquiry (admin)
// @access  Private
router.put('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });
    res.status(200).json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/enquiries/:id/notes
// @desc    Add admin note to enquiry
// @access  Private
router.post('/:id/notes', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });

    enquiry.adminNotes.push({ note: req.body.note, createdAt: new Date() });
    await enquiry.save();

    res.status(200).json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/enquiries/:id/convert-to-order
// @desc    Convert an enquiry to an order
// @access  Private
router.post('/:id/convert-to-order', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id).populate('category', 'name nameHi');
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });

    if (enquiry.convertedToOrder) {
      return res.status(400).json({ success: false, message: 'Enquiry has already been converted to an order', orderId: enquiry.convertedToOrder });
    }

    const { unitPrice = enquiry.quotationAmount || 0, deliveryCharge = 0, discount = 0, taxRate = 18 } = req.body;

    const specs = [
      enquiry.dimensions ? `Dim: ${enquiry.dimensions}` : '',
      enquiry.material ? `Material: ${enquiry.material}` : '',
      enquiry.color ? `Color: ${enquiry.color}` : '',
    ].filter(Boolean).join(' | ');

    const itemTotal = enquiry.quantity * unitPrice;
    const cgst = (itemTotal * (taxRate / 2)) / 100;
    const sgst = (itemTotal * (taxRate / 2)) / 100;

    const orderData = {
      customer: {
        name: enquiry.customerName,
        mobileNumber: enquiry.mobileNumber,
        email: enquiry.email || '',
      },
      items: [
        {
          productName: enquiry.category?.name || 'Custom Work',
          productNameHi: enquiry.category?.nameHi || '',
          specifications: specs,
          quantity: enquiry.quantity || 1,
          unitPrice: Number(unitPrice),
          discount: 0,
          total: itemTotal,
        },
      ],
      customizationDetails: enquiry.description || '',
      deliveryCharge: Number(deliveryCharge),
      discount: Number(discount),
      taxDetails: {
        cgst,
        sgst,
        igst: 0,
        totalTax: cgst + sgst,
      },
      orderStatus: 'confirmed',
      enquiryRef: enquiry._id,
    };

    const order = await Order.create(orderData);

    // Update or link customer
    let customer = await Customer.findOne({ mobileNumber: enquiry.mobileNumber });
    if (!customer) {
      customer = await Customer.create({
        name: enquiry.customerName,
        mobileNumber: enquiry.mobileNumber,
        email: enquiry.email || '',
      });
    }
    customer.orders.push(order._id);
    await customer.save();

    // Update enquiry status
    enquiry.status = 'converted';
    enquiry.convertedToOrder = order._id;
    await enquiry.save();

    // Log activity
    await OrderActivity.create({
      order: order._id,
      action: 'Converted from Enquiry',
      details: `Created from enquiry ${enquiry.enquiryNumber}`,
      performedBy: req.admin._id,
    });

    res.status(201).json({
      success: true,
      message: 'Enquiry converted to order successfully',
      data: { order, enquiry },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
