/**
 * Format Indian Currency (₹)
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(Number(amount))) return '₹0.00';
  const num = Number(amount);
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

  return `₹${sign}${intPart}.${decPart}`;
};

/**
 * Format Date (DD/MM/YYYY)
 */
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

/**
 * Build WhatsApp Link with pre-filled message
 */
export const buildWhatsAppLink = (phone, text = '') => {
  if (!phone) return '#';
  // Strip non-digits
  let cleanNumber = phone.replace(/\D/g, '');
  if (cleanNumber.length === 10) {
    cleanNumber = '91' + cleanNumber;
  }
  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
};

/**
 * Clean phone for tel: link
 */
export const buildTelLink = (phone) => {
  if (!phone) return '#';
  return `tel:${phone.replace(/\s+/g, '')}`;
};
