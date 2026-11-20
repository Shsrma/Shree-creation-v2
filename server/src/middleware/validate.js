import { validationResult, body, param } from 'express-validator';

/**
 * Validation middleware - checks validation results and returns errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: extractedErrors,
    });
  }
  next();
};

/**
 * Indian mobile number validation
 * Accepts: +91XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX, XXXXXXXXXX
 */
const validateMobileNumber = () =>
  body('mobileNumber')
    .trim()
    .notEmpty()
    .withMessage('Mobile number is required')
    .matches(/^(\+91|91|0)?[6-9]\d{9}$/)
    .withMessage('Please provide a valid Indian mobile number');

/**
 * PIN code validation (6 digits)
 */
const validatePinCode = (field = 'pinCode') =>
  body(field)
    .optional()
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('PIN code must be a 6-digit number');

/**
 * Email validation (optional field)
 */
const validateOptionalEmail = () =>
  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail();

/**
 * Required email validation
 */
const validateRequiredEmail = () =>
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail();

/**
 * MongoDB ObjectId validation for params
 */
const validateObjectId = (paramName = 'id') =>
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} format`);

/**
 * Sanitize string input
 */
const sanitizeString = (field) =>
  body(field).optional().trim().escape();

/**
 * Common validation chains
 */
const enquiryValidation = [
  body('customerName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  validateMobileNumber(),
  validateOptionalEmail(),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isMongoId()
    .withMessage('Invalid category'),
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
];

const orderValidation = [
  body('customer.name')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required'),
  body('customer.mobileNumber')
    .trim()
    .notEmpty()
    .withMessage('Mobile number is required')
    .matches(/^(\+91|91|0)?[6-9]\d{9}$/)
    .withMessage('Please provide a valid Indian mobile number'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('At least one item is required'),
  body('items.*.productName')
    .trim()
    .notEmpty()
    .withMessage('Product name is required for each item'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('items.*.unitPrice')
    .isFloat({ min: 0 })
    .withMessage('Unit price must be a positive number'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export {
  validate,
  validateMobileNumber,
  validatePinCode,
  validateOptionalEmail,
  validateRequiredEmail,
  validateObjectId,
  sanitizeString,
  enquiryValidation,
  orderValidation,
  loginValidation,
};
