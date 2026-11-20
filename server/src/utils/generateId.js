import mongoose from 'mongoose';

/**
 * Generate a sequential ID with the format: PREFIX-YYYYMMDD-NNN
 * Uses a counter collection in MongoDB to ensure uniqueness and sequentiality
 */

// Counter schema for tracking sequential numbers
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model('Counter', counterSchema);

/**
 * Get the next sequential number for a given prefix and date
 */
const getNextSequence = async (prefix) => {
  const today = new Date();
  const dateStr = today.getFullYear().toString() +
    String(today.getMonth() + 1).padStart(2, '0') +
    String(today.getDate()).padStart(2, '0');

  const counterId = `${prefix}-${dateStr}`;

  const counter = await Counter.findByIdAndUpdate(
    counterId,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return `${prefix}-${dateStr}-${String(counter.seq).padStart(3, '0')}`;
};

/**
 * Generate enquiry number (ENQ-YYYYMMDD-NNN)
 */
const generateEnquiryNumber = async () => {
  return getNextSequence('ENQ');
};

/**
 * Generate order number (ORD-YYYYMMDD-NNN)
 */
const generateOrderNumber = async () => {
  return getNextSequence('ORD');
};

/**
 * Generate payment ID (PAY-YYYYMMDD-NNN)
 */
const generatePaymentId = async () => {
  return getNextSequence('PAY');
};

/**
 * Generate invoice number (SC-INV-YYYY-NNN)
 */
const generateInvoiceNumber = async () => {
  const today = new Date();
  const year = today.getFullYear().toString();
  const counterId = `SC-INV-${year}`;

  const counter = await Counter.findByIdAndUpdate(
    counterId,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return `SC-INV-${year}-${String(counter.seq).padStart(3, '0')}`;
};

export {
  generateEnquiryNumber,
  generateOrderNumber,
  generatePaymentId,
  generateInvoiceNumber,
};
