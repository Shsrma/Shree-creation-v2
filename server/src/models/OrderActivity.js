import mongoose from 'mongoose';

const orderActivitySchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Order reference is required'],
    },
    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
    },
    details: {
      type: String,
      default: '',
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: [true, 'Performed by reference is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Index for quick lookup by order
orderActivitySchema.index({ order: 1, createdAt: -1 });

const OrderActivity = mongoose.model('OrderActivity', orderActivitySchema);

export default OrderActivity;
