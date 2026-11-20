import mongoose from 'mongoose';
import { generatePaymentId } from '../utils/generateId.js';

const paymentSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      unique: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Order reference is required'],
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    paymentMethod: {
      type: String,
      enum: [
        'upi',
        'google_pay',
        'phonepe',
        'paytm',
        'bank_transfer',
        'debit_card',
        'credit_card',
        'payment_gateway',
        'other',
      ],
      required: [true, 'Payment method is required'],
    },
    transactionId: {
      type: String,
      default: '',
      trim: true,
    },
    referenceId: {
      type: String,
      default: '',
      trim: true,
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['pending', 'successful', 'failed', 'refunded', 'partial'],
      default: 'pending',
    },
    screenshot: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    adminNotes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate payment ID before saving
paymentSchema.pre('save', async function (next) {
  if (this.isNew && !this.paymentId) {
    try {
      this.paymentId = await generatePaymentId();
    } catch (error) {
      return next(error);
    }
  }
  next();
});

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
