import mongoose from 'mongoose';
import { generateEnquiryNumber } from '../utils/generateId.js';

const referenceImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    originalName: { type: String, default: '' },
  },
  { _id: false }
);

const adminNoteSchema = new mongoose.Schema(
  {
    note: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const enquirySchema = new mongoose.Schema(
  {
    enquiryNumber: {
      type: String,
      unique: true,
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    dimensions: {
      type: String,
      default: '',
    },
    material: {
      type: String,
      default: '',
    },
    color: {
      type: String,
      default: '',
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'Quantity must be at least 1'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    referenceImages: {
      type: [referenceImageSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'reviewed', 'quoted', 'converted', 'rejected', 'closed'],
      default: 'new',
    },
    adminNotes: {
      type: [adminNoteSchema],
      default: [],
    },
    quotationAmount: {
      type: Number,
      default: 0,
      min: [0, 'Quotation amount cannot be negative'],
    },
    quotationDetails: {
      type: String,
      default: '',
    },
    convertedToOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate enquiry number before saving
enquirySchema.pre('save', async function (next) {
  if (this.isNew && !this.enquiryNumber) {
    try {
      this.enquiryNumber = await generateEnquiryNumber();
    } catch (error) {
      return next(error);
    }
  }
  next();
});

const Enquiry = mongoose.model('Enquiry', enquirySchema);

export default Enquiry;
