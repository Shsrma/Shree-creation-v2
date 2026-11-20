import express from 'express';
import Enquiry from '../models/Enquiry.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId, enquiryValidation, validate } from '../middleware/validate.js';

const router = express.Router();

// @route   GET /api/enquiries
// @desc    Get all enquiries
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Enquiry.countDocuments(filter);
    const enquiries = await Enquiry.find(filter)
      .populate('category', 'name nameHi')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true, count: enquiries.length, total,
      page: Number(page), pages: Math.ceil(total / Number(limit)),
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/enquiries/:id
// @desc    Get single enquiry
// @access  Private
router.get('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('category', 'name nameHi')
      .populate('convertedToOrder');
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });
    res.status(200).json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/enquiries
// @desc    Create new enquiry (public - customer facing)
// @access  Public
router.post('/', enquiryValidation, validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.create(req.body);
    res.status(201).json({ success: true, message: 'Enquiry submitted successfully', data: enquiry });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/enquiries/:id
// @desc    Update enquiry (admin)
// @access  Private
router.put('/:id', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });
    res.status(200).json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/enquiries/:id/notes
// @desc    Add admin note to enquiry
// @access  Private
router.post('/:id/notes', protect, validateObjectId(), validate, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });

    enquiry.adminNotes.push({ note: req.body.note, createdAt: new Date() });
    await enquiry.save();

    res.status(200).json({ success: true, data: enquiry });
  } catch (error) {
    next(error);
  }
});

export default router;
