import express from 'express';
import Invoice from '../models/Invoice.js';
import Order from '../models/Order.js';
import BusinessSettings from '../models/BusinessSettings.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId, validate } from '../middleware/validate.js';
import { generateInvoicePDF } from '../utils/pdfGenerator.js';

const router = express.Router();

// @route   GET /api/invoices
// @desc    Get all invoices
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (type) filter.type = type;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Invoice.countDocuments(filter);
    const invoices = await Invoice.find(filter)
      .populate('order', 'orderNumber')
      .populate('generatedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true, count: invoices.length, total,
      page: Number(page), pages: Math.ceil(total / Number(limit)),
      data: invoices,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/invoices/:id
// @desc    Get single invoice
// @access  Private
router.get('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('order')
      .populate('generatedBy', 'name email');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.status(200).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/invoices
// @desc    Generate invoice from order
// @access  Private
router.post('/', protect, async (req, res, next) => {
  try {
    const { orderId, type = 'invoice' } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const settings = await BusinessSettings.getSettings();

    const invoiceData = {
      type,
      order: order._id,
      customer: {
        name: order.customer.name,
        mobileNumber: order.customer.mobileNumber,
        email: order.customer.email,
        billingAddress: order.billingAddress,
      },
      businessDetails: {
        name: settings.businessName,
        address: settings.address.fullAddress,
        phone: settings.phone,
        email: settings.email,
        gstin: settings.gst.gstin,
        logo: settings.logo.url,
      },
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      deliveryCharge: order.deliveryCharge,
      taxDetails: {
        cgst: order.taxDetails.cgst,
        sgst: order.taxDetails.sgst,
        igst: order.taxDetails.igst,
        totalTax: order.taxDetails.totalTax,
        hsnSac: settings.gst.hsnSacCode,
        taxRate: settings.gst.defaultTaxRate,
      },
      totalAmount: order.totalAmount,
      amountPaid: order.amountPaid,
      remainingBalance: order.remainingBalance,
      terms: type === 'quotation' ? settings.invoiceTerms : settings.termsAndConditions,
      generatedBy: req.admin._id,
    };

    const invoice = await Invoice.create(invoiceData);

    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/invoices/:id/pdf
// @desc    Download invoice as PDF
// @access  Private
router.get('/:id/pdf', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('generatedBy', 'name');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

    const pdfBuffer = await generateInvoicePDF(invoice.toObject(), invoice.type);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${invoice.invoiceNumber}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
});

export default router;
