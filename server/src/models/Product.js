import mongoose from 'mongoose';

const colorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    nameHi: { type: String, default: '' },
    hexCode: { type: String, default: '' },
  },
  { _id: false }
);

const sizeSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    dimensions: { type: String, default: '' },
  },
  { _id: false }
);

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    nameHi: {
      type: String,
      trim: true,
      default: '',
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    descriptionHi: {
      type: String,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    images: {
      type: [imageSchema],
      default: [],
    },
    material: {
      type: String,
      default: '',
    },
    materialHi: {
      type: String,
      default: '',
    },
    colors: {
      type: [colorSchema],
      default: [],
    },
    sizes: {
      type: [sizeSchema],
      default: [],
    },
    priceDisplay: {
      type: String,
      enum: ['contact', 'starting', 'fixed'],
      default: 'contact',
    },
    startingPrice: {
      type: Number,
      default: 0,
      min: [0, 'Price cannot be negative'],
    },
    fixedPrice: {
      type: Number,
      default: 0,
      min: [0, 'Price cannot be negative'],
    },
    customizationOptions: {
      type: [String],
      default: [],
    },
    customizationOptionsHi: {
      type: [String],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    seoTitle: {
      type: String,
      default: '',
      maxlength: [70, 'SEO title cannot exceed 70 characters'],
    },
    seoDescription: {
      type: String,
      default: '',
      maxlength: [160, 'SEO description cannot exceed 160 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Generate slug before saving
productSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
  next();
});

// Indexes
productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ category: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isActive: 1 });

const Product = mongoose.model('Product', productSchema);

export default Product;
