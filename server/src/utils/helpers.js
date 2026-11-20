/**
 * Calculate order totals including tax
 * @param {Array} items - Order items array
 * @param {Number} deliveryCharge - Delivery charge
 * @param {Number} taxRate - Tax rate percentage (e.g., 18 for 18%)
 * @param {String} taxType - 'inclusive' or 'exclusive'
 * @returns {Object} Calculated totals
 */
const calculateOrderTotals = (items, deliveryCharge = 0, taxRate = 18, taxType = 'exclusive') => {
  // Calculate item totals
  const processedItems = items.map((item) => ({
    ...item,
    total: item.quantity * item.unitPrice - (item.discount || 0),
  }));

  const subtotal = processedItems.reduce((sum, item) => sum + item.total, 0);

  let taxableAmount;
  let totalTax;

  if (taxType === 'inclusive') {
    // Tax is included in the price
    taxableAmount = subtotal / (1 + taxRate / 100);
    totalTax = subtotal - taxableAmount;
  } else {
    // Tax is added on top
    taxableAmount = subtotal;
    totalTax = (taxableAmount * taxRate) / 100;
  }

  // Split tax into CGST and SGST (intra-state) - half each
  const cgst = totalTax / 2;
  const sgst = totalTax / 2;
  const igst = 0; // For inter-state, set igst = totalTax and cgst = sgst = 0

  const totalAmount =
    taxType === 'inclusive'
      ? subtotal + deliveryCharge
      : subtotal + totalTax + deliveryCharge;

  return {
    items: processedItems,
    subtotal: Math.round(subtotal * 100) / 100,
    deliveryCharge,
    taxDetails: {
      cgst: Math.round(cgst * 100) / 100,
      sgst: Math.round(sgst * 100) / 100,
      igst: Math.round(igst * 100) / 100,
      totalTax: Math.round(totalTax * 100) / 100,
    },
    totalAmount: Math.round(totalAmount * 100) / 100,
  };
};

/**
 * Format amount as Indian currency (₹X,XX,XXX.XX)
 * @param {Number} amount - The amount to format
 * @returns {String} Formatted currency string
 */
const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '₹0.00';

  const num = Number(amount);
  if (isNaN(num)) return '₹0.00';

  // Indian numbering system formatting
  const parts = num.toFixed(2).split('.');
  let intPart = parts[0];
  const decPart = parts[1];

  // Handle negative numbers
  let sign = '';
  if (intPart.startsWith('-')) {
    sign = '-';
    intPart = intPart.substring(1);
  }

  // Apply Indian grouping: last 3 digits, then groups of 2
  if (intPart.length > 3) {
    const lastThree = intPart.substring(intPart.length - 3);
    const remaining = intPart.substring(0, intPart.length - 3);
    const formatted = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    intPart = formatted + ',' + lastThree;
  }

  return `₹${sign}${intPart}.${decPart}`;
};

/**
 * Format amount for PDF documents using ASCII 'Rs.' to prevent PDFKit font encoding issues
 * @param {Number} amount - The amount to format
 * @returns {String} Formatted currency string with 'Rs.' prefix
 */
const formatCurrencyPDF = (amount) => {
  if (amount === null || amount === undefined) return 'Rs. 0.00';

  const num = Number(amount);
  if (isNaN(num)) return 'Rs. 0.00';

  const parts = num.toFixed(2).split('.');
  let intPart = parts[0];
  const decPart = parts[1];

  let sign = '';
  if (intPart.startsWith('-')) {
    sign = '-';
    intPart = intPart.substring(1);
  }

  if (intPart.length > 3) {
    const lastThree = intPart.substring(intPart.length - 3);
    const remaining = intPart.substring(0, intPart.length - 3);
    const formatted = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    intPart = formatted + ',' + lastThree;
  }

  return `Rs. ${sign}${intPart}.${decPart}`;
};

/**
 * Format date as DD/MM/YYYY
 * @param {Date|String} date - Date to format
 * @returns {String} Formatted date string
 */
const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
};

/**
 * Format date and time as DD/MM/YYYY HH:mm
 * @param {Date|String} date - Date to format
 * @returns {String} Formatted date-time string
 */
const formatDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');

  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

/**
 * Generate URL-friendly slug from text
 * @param {String} text - Text to slugify
 * @returns {String} URL-friendly slug
 */
const generateSlug = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')   // Remove non-word chars (except spaces and hyphens)
    .replace(/\s+/g, '-')        // Replace spaces with hyphens
    .replace(/-+/g, '-')         // Collapse multiple hyphens
    .replace(/^-+|-+$/g, '');    // Trim leading/trailing hyphens
};

/**
 * Validate Indian mobile number
 * Accepts: +91XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX, XXXXXXXXXX
 * @param {String} number - Mobile number to validate
 * @returns {Boolean} True if valid
 */
const validateIndianMobile = (number) => {
  if (!number) return false;
  const cleaned = number.toString().trim();
  return /^(\+91|91|0)?[6-9]\d{9}$/.test(cleaned);
};

/**
 * Validate Indian PIN code (6 digits)
 * @param {String} pinCode - PIN code to validate
 * @returns {Boolean} True if valid
 */
const validatePinCode = (pinCode) => {
  if (!pinCode) return false;
  return /^\d{6}$/.test(pinCode.toString().trim());
};

export {
  calculateOrderTotals,
  formatCurrency,
  formatCurrencyPDF,
  formatDate,
  formatDateTime,
  generateSlug,
  validateIndianMobile,
  validatePinCode,
};
