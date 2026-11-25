import express from 'express';
import { protect } from '../middleware/auth.js';
import { uploadSingle, uploadMultiple, uploadReferenceImages } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import cloudinary from '../config/cloudinary.js';

const router = express.Router();

// @route   POST /api/upload/single
// @desc    Upload single image
// @access  Private
router.post('/single', protect, uploadLimiter, (req, res, next) => {
  uploadSingle(req, res, (err) => {
    if (err) return next(err);

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: req.file.path,
        publicId: req.file.filename,
      },
    });
  });
});

// @route   POST /api/upload/multiple
// @desc    Upload multiple images (max 10)
// @access  Private
router.post('/multiple', protect, uploadLimiter, (req, res, next) => {
  uploadMultiple(req, res, (err) => {
    if (err) return next(err);

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const images = req.files.map((file) => ({
      url: file.path,
      publicId: file.filename,
    }));

    res.status(200).json({
      success: true,
      message: `${images.length} image(s) uploaded successfully`,
      data: images,
    });
  });
});

// @route   POST /api/upload/reference
// @desc    Upload reference images for customer enquiry (public, max 5)
// @access  Public
router.post('/reference', uploadLimiter, (req, res, next) => {
  uploadReferenceImages(req, res, (err) => {
    if (err) return next(err);

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const images = req.files.map((file) => ({
      url: file.path,
      publicId: file.filename,
      originalName: file.originalname,
    }));

    res.status(200).json({
      success: true,
      message: `${images.length} reference image(s) uploaded successfully`,
      data: images,
    });
  });
});

// @route   DELETE /api/upload
// @desc    Delete an image from Cloudinary by publicId in body
// @access  Private
router.delete('/', protect, async (req, res, next) => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).json({ success: false, message: 'publicId is required' });
    }
    const result = await cloudinary.uploader.destroy(publicId);
    res.status(200).json({ success: true, message: 'Image deleted successfully', data: result });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/upload/*
// @desc    Delete an image from Cloudinary (supports folder slashes)
// @access  Private
router.delete('/*', protect, async (req, res, next) => {
  try {
    const publicId = req.params[0];
    if (!publicId) {
      return res.status(400).json({ success: false, message: 'publicId is required' });
    }
    const result = await cloudinary.uploader.destroy(publicId);
    res.status(200).json({ success: true, message: 'Image deleted successfully', data: result });
  } catch (error) {
    next(error);
  }
});

export default router;
