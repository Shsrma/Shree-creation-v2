import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import cloudinary from '../config/cloudinary.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId, validate } from '../middleware/validate.js';

const router = express.Router();

// Helper to safely delete Cloudinary images
const deleteCloudinaryImages = async (images = []) => {
  for (const img of images) {
    if (img?.publicId) {
      try {
        await cloudinary.uploader.destroy(img.publicId);
      } catch (err) {
        console.warn(`Cloudinary cleanup failed for ${img.publicId}:`, err.message);
      }
    }
  }
};

// @route   GET /api/products
// @desc    Get all products (with category ObjectId/slug, search, sort, pagination)
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { category, featured, active, page = 1, limit = 20, search, sort = 'newest' } = req.query;
    const filter = {};

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.status(200).json({
            success: true,
            count: 0,
            total: 0,
            page: Number(page),
            pages: 0,
            data: [],
          });
        }
      }
    }

    if (featured === 'true') filter.isFeatured = true;
    if (active === 'all') {
      // Admin can pass active=all to see both active & inactive
    } else if (active !== undefined) {
      filter.isActive = active === 'true';
    } else {
      filter.isActive = true;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { nameHi: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { material: { $regex: search, $options: 'i' } },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { startingPrice: 1, fixedPrice: 1 };
    else if (sort === 'price_desc') sortObj = { startingPrice: -1, fixedPrice: -1 };
    else if (sort === 'name') sortObj = { name: 1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('category', 'name nameHi slug')
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: products,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/products/:idOrSlug
// @desc    Get single product by ObjectId or slug
// @access  Public
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const product = await Product.findOne(query).populate('category', 'name nameHi slug');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/products
// @desc    Create product
// @access  Private
router.post('/', protect, async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    const populated = await product.populate('category', 'name nameHi slug');
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/products/:id
// @desc    Update product (cleans up removed Cloudinary images)
// @access  Private
router.put('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

    if (Array.isArray(req.body.images)) {
      const nextIds = new Set(req.body.images.map((img) => img.publicId).filter(Boolean));
      const removed = existing.images.filter((img) => img.publicId && !nextIds.has(img.publicId));
      await deleteCloudinaryImages(removed);
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('category', 'name nameHi slug');

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product & its Cloudinary images
// @access  Private
router.delete('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    await deleteCloudinaryImages(product.images);
    res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
