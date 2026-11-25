import express from 'express';
import Gallery from '../models/Gallery.js';
import cloudinary from '../config/cloudinary.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId, validate } from '../middleware/validate.js';

const router = express.Router();

// @route   GET /api/gallery
// @desc    Get all gallery items
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.active !== 'false') filter.isActive = true;

    const gallery = await Gallery.find(filter)
      .populate('category', 'name nameHi slug')
      .sort({ displayOrder: 1, createdAt: -1 });

    res.status(200).json({ success: true, count: gallery.length, data: gallery });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/gallery/:id
// @desc    Get single gallery item
// @access  Public
router.get('/:id', validateObjectId(), validate, async (req, res, next) => {
  try {
    const item = await Gallery.findById(req.params.id).populate('category', 'name nameHi slug');
    if (!item) return res.status(404).json({ success: false, message: 'Gallery item not found' });
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/gallery
// @desc    Create gallery item
// @access  Private
router.post('/', protect, async (req, res, next) => {
  try {
    const item = await Gallery.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/gallery/:id
// @desc    Update gallery item
// @access  Private
router.put('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const item = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Gallery item not found' });
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/gallery/:id
// @desc    Delete gallery item & Cloudinary image
// @access  Private
router.delete('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const item = await Gallery.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Gallery item not found' });

    if (item.image?.publicId) {
      try {
        await cloudinary.uploader.destroy(item.image.publicId);
      } catch (err) {
        console.warn(`Cloudinary cleanup failed for ${item.image.publicId}:`, err.message);
      }
    }

    res.status(200).json({ success: true, message: 'Gallery item deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
