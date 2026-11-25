import mongoose from 'mongoose';
import { generateOrderNumber } from '../utils/generateId.js';

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, default: '' },
    area: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pinCode: { type: String, default: '' },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productName: { type: String, required: true },
    productNameHi: { type: String, default: '' },
    description: { type: String, default: '' },
    specifications: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    unitPrice: { type: Number, required: true, min: 0, default: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
    },
    customer: {
      name: { type: String, required: [true, 'Customer name is required'] },
      mobileNumber: { type: String, required: [true, 'Mobile number is required'] },
      email: { type: String, default: '' },
    },
    billingAddress: {
      type: addressSchema,
      default: () => ({}),
    },
    deliveryAddress: {
      type: addressSchema,
      default: () => ({}),
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'At least one item is required in the order',
      },
    },
    customizationDetails: {
      type: String,
      default: '',
    },
    subtotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    deliveryCharge: {
      type: Number,
      default: 0,
      min: 0,
    },
    taxDetails: {
      cgst: { type: Number, default: 0 },
      sgst: { type: Number, default: 0 },
      igst: { type: Number, default: 0 },
      totalTax: { type: Number, default: 0 },
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    amountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    remainingBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'partial', 'paid', 'refunded'],
      default: 'unpaid',
    },
    orderStatus: {
      type: String,
      enum: [
        'enquiry_received',
        'quotation_sent',
        'confirmed',
        'advance_payment_received',
        'in_production',
        'ready_dispatch',
        'shipped',
        'delivered',
        'cancelled',
      ],
      default: 'enquiry_received',
    },
    expectedDeliveryDate: {
      type: Date,
      default: null,
    },
    enquiryRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate order number before saving
orderSchema.pre('save', async function (next) {
  if (this.isNew && !this.orderNumber) {
    try {
      this.orderNumber = await generateOrderNumber();
    } catch (error) {
      return next(error);
    }
  }

  // Calculate item totals
  if (this.items && this.items.length > 0) {
    this.items.forEach((item) => {
      item.total = item.quantity * item.unitPrice - (item.discount || 0);
    });
  }

  // Calculate subtotal from items
  this.subtotal = this.items.reduce((sum, item) => sum + item.total, 0);

  // Calculate total amount
  this.totalAmount =
    this.subtotal +
    (this.deliveryCharge || 0) +
    (this.taxDetails?.totalTax || 0) -
    (this.discount || 0);

  // Calculate remaining balance
  this.remainingBalance = this.totalAmount - (this.amountPaid || 0);

  // Update payment status
  if (this.amountPaid >= this.totalAmount && this.totalAmount > 0) {
    this.paymentStatus = 'paid';
  } else if (this.amountPaid > 0 && this.amountPaid < this.totalAmount) {
    this.paymentStatus = 'partial';
  } else if (this.amountPaid === 0) {
    this.paymentStatus = 'unpaid';
  }

  next();
});

const Order = mongoose.model('Order', orderSchema);

export default Order;
