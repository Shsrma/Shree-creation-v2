import express from 'express';
import BusinessSettings from '../models/BusinessSettings.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/settings
// @desc    Get business settings (public)
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const settings = await BusinessSettings.getSettings();
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/settings
// @desc    Update business settings
// @access  Private (Admin)
router.put('/', protect, async (req, res, next) => {
  try {
    const settings = await BusinessSettings.getSettings();
    Object.assign(settings, req.body);
    await settings.save();
    res.status(200).json({ success: true, message: 'Settings updated', data: settings });
  } catch (error) {
    next(error);
  }
});

export default router;
