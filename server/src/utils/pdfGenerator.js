import PDFDocument from 'pdfkit';
import { formatCurrencyPDF as formatCurrency, formatDate } from './helpers.js';

/**
 * Generate a professional invoice/receipt PDF
 * @param {Object} invoiceData - Invoice data object
 * @param {String} type - 'invoice', 'quotation', or 'receipt'
 * @returns {Promise<Buffer>} PDF buffer
 */
const generateInvoicePDF = (invoiceData, type = 'invoice') => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 40,
        bufferPages: true,
        info: {
          Title: `${type.charAt(0).toUpperCase() + type.slice(1)} - ${invoiceData.invoiceNumber}`,
          Author: invoiceData.businessDetails?.name || 'Shree Creation',
        },
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const pageWidth = doc.page.width - 80; // margins
      const leftMargin = 40;

      // ===== HEADER =====
      drawHeader(doc, invoiceData, type, leftMargin, pageWidth);

      // ===== CUSTOMER DETAILS =====
      drawCustomerDetails(doc, invoiceData, leftMargin, pageWidth);

      // ===== ITEMS TABLE =====
      drawItemsTable(doc, invoiceData, leftMargin, pageWidth);

      // ===== TOTALS =====
      drawTotals(doc, invoiceData, type, leftMargin, pageWidth);

      // ===== FOOTER / TERMS =====
      drawFooter(doc, invoiceData, type, leftMargin, pageWidth);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

function drawHeader(doc, data, type, leftMargin, pageWidth) {
  const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);

  // Business name
  doc.fontSize(20).font('Helvetica-Bold').text(data.businessDetails?.name || 'Shree Creation', leftMargin, 40);

  // Business contact info
  doc.fontSize(9).font('Helvetica');
  let yPos = 65;
  if (data.businessDetails?.address) {
    doc.text(data.businessDetails.address, leftMargin, yPos);
    yPos += 12;
  }
  if (data.businessDetails?.phone) {
    doc.text(`Phone: ${data.businessDetails.phone}`, leftMargin, yPos);
    yPos += 12;
  }
  if (data.businessDetails?.email) {
    doc.text(`Email: ${data.businessDetails.email}`, leftMargin, yPos);
    yPos += 12;
  }
  if (data.businessDetails?.gstin) {
    doc.text(`GSTIN: ${data.businessDetails.gstin}`, leftMargin, yPos);
    yPos += 12;
  }

  // Invoice type and number on the right
  const rightX = leftMargin + pageWidth - 200;
  doc.fontSize(16).font('Helvetica-Bold').text(typeLabel.toUpperCase(), rightX, 40, { width: 200, align: 'right' });
  doc.fontSize(10).font('Helvetica');
  doc.text(`#${data.invoiceNumber}`, rightX, 60, { width: 200, align: 'right' });
  doc.text(`Date: ${formatDate(data.createdAt || new Date())}`, rightX, 75, { width: 200, align: 'right' });

  // Divider line
  doc.moveTo(leftMargin, yPos + 5).lineTo(leftMargin + pageWidth, yPos + 5).lineWidth(1).stroke('#333333');
  doc.y = yPos + 15;
}

function drawCustomerDetails(doc, data, leftMargin, pageWidth) {
  const yStart = doc.y;

  doc.fontSize(11).font('Helvetica-Bold').text('Bill To:', leftMargin, yStart);
  doc.fontSize(10).font('Helvetica');

  let yPos = yStart + 16;
  if (data.customer?.name) {
    doc.font('Helvetica-Bold').text(data.customer.name, leftMargin, yPos);
    doc.font('Helvetica');
    yPos += 14;
  }
  if (data.customer?.mobileNumber) {
    doc.text(`Mobile: ${data.customer.mobileNumber}`, leftMargin, yPos);
    yPos += 12;
  }
  if (data.customer?.email) {
    doc.text(`Email: ${data.customer.email}`, leftMargin, yPos);
    yPos += 12;
  }
  if (data.customer?.billingAddress) {
    const addr = data.customer.billingAddress;
    const parts = [addr.street, addr.area, addr.city, addr.state, addr.pinCode].filter(Boolean);
    if (parts.length > 0) {
      doc.text(parts.join(', '), leftMargin, yPos, { width: pageWidth / 2 });
      yPos += 24;
    }
  }

  doc.y = yPos + 10;
}

function drawItemsTable(doc, data, leftMargin, pageWidth) {
  const items = data.items || [];
  const colWidths = {
    sno: 30,
    description: pageWidth - 240,
    qty: 50,
    rate: 80,
    amount: 80,
  };

  let yPos = doc.y;

  // Table header
  doc.rect(leftMargin, yPos, pageWidth, 22).fill('#2c3e50');
  doc.fillColor('#ffffff').fontSize(9).font('Helvetica-Bold');

  let xPos = leftMargin + 5;
  doc.text('S.No', xPos, yPos + 6, { width: colWidths.sno });
  xPos += colWidths.sno;
  doc.text('Description', xPos, yPos + 6, { width: colWidths.description });
  xPos += colWidths.description;
  doc.text('Qty', xPos, yPos + 6, { width: colWidths.qty, align: 'center' });
  xPos += colWidths.qty;
  doc.text('Rate', xPos, yPos + 6, { width: colWidths.rate, align: 'right' });
  xPos += colWidths.rate;
  doc.text('Amount', xPos, yPos + 6, { width: colWidths.amount, align: 'right' });

  yPos += 22;
  doc.fillColor('#000000');

  // Table rows
  items.forEach((item, index) => {
    // Check for page break
    if (yPos > doc.page.height - 180) {
      doc.addPage();
      yPos = 40;
    }

    const rowHeight = 20;
    const bgColor = index % 2 === 0 ? '#f8f9fa' : '#ffffff';
    doc.rect(leftMargin, yPos, pageWidth, rowHeight).fill(bgColor);
    doc.fillColor('#000000').fontSize(9).font('Helvetica');

    xPos = leftMargin + 5;
    doc.text(String(index + 1), xPos, yPos + 5, { width: colWidths.sno });
    xPos += colWidths.sno;

    const itemDesc = item.productName + (item.specifications ? ` - ${item.specifications}` : '');
    doc.text(itemDesc, xPos, yPos + 5, { width: colWidths.description });
    xPos += colWidths.description;

    doc.text(String(item.quantity), xPos, yPos + 5, { width: colWidths.qty, align: 'center' });
    xPos += colWidths.qty;
    doc.text(formatCurrency(item.unitPrice), xPos, yPos + 5, { width: colWidths.rate, align: 'right' });
    xPos += colWidths.rate;
    doc.text(formatCurrency(item.total || item.quantity * item.unitPrice), xPos, yPos + 5, { width: colWidths.amount, align: 'right' });

    yPos += rowHeight;
  });

  // Bottom border
  doc.moveTo(leftMargin, yPos).lineTo(leftMargin + pageWidth, yPos).lineWidth(0.5).stroke('#333333');

  doc.y = yPos + 10;
}

function drawTotals(doc, data, type, leftMargin, pageWidth) {
  const totalsX = leftMargin + pageWidth - 220;
  const labelWidth = 120;
  const valueWidth = 100;
  let yPos = doc.y;

  const addTotalRow = (label, value, bold = false) => {
    doc.fontSize(10).font(bold ? 'Helvetica-Bold' : 'Helvetica');
    doc.text(label, totalsX, yPos, { width: labelWidth, align: 'right' });
    doc.text(formatCurrency(value), totalsX + labelWidth, yPos, { width: valueWidth, align: 'right' });
    yPos += 16;
  };

  addTotalRow('Subtotal:', data.subtotal);

  if (data.discount > 0) {
    addTotalRow('Discount:', -data.discount);
  }

  if (data.deliveryCharge > 0) {
    addTotalRow('Delivery Charge:', data.deliveryCharge);
  }

  if (data.taxDetails) {
    if (data.taxDetails.cgst > 0) {
      addTotalRow(`CGST (${(data.taxDetails.taxRate || 18) / 2}%):`, data.taxDetails.cgst);
    }
    if (data.taxDetails.sgst > 0) {
      addTotalRow(`SGST (${(data.taxDetails.taxRate || 18) / 2}%):`, data.taxDetails.sgst);
    }
    if (data.taxDetails.igst > 0) {
      addTotalRow(`IGST (${data.taxDetails.taxRate || 18}%):`, data.taxDetails.igst);
    }
  }

  // Divider before total
  doc.moveTo(totalsX, yPos).lineTo(totalsX + labelWidth + valueWidth, yPos).lineWidth(1).stroke('#333333');
  yPos += 5;

  addTotalRow('Total Amount:', data.totalAmount, true);

  if (type === 'receipt' || type === 'invoice') {
    if (data.amountPaid > 0) {
      addTotalRow('Amount Paid:', data.amountPaid);
    }
    if (data.remainingBalance > 0) {
      addTotalRow('Balance Due:', data.remainingBalance, true);
    }
  }

  doc.y = yPos + 15;
}

function drawFooter(doc, data, type, leftMargin, pageWidth) {
  let yPos = doc.y;

  // Check for page break
  if (yPos > doc.page.height - 120) {
    doc.addPage();
    yPos = 40;
  }

  // Payment details for receipt
  if ((type === 'receipt' || type === 'invoice') && data.paymentMethod) {
    doc.fontSize(10).font('Helvetica-Bold').text('Payment Details:', leftMargin, yPos);
    yPos += 14;
    doc.fontSize(9).font('Helvetica');
    doc.text(`Method: ${data.paymentMethod.replace(/_/g, ' ').toUpperCase()}`, leftMargin, yPos);
    yPos += 12;
    if (data.transactionId) {
      doc.text(`Transaction ID: ${data.transactionId}`, leftMargin, yPos);
      yPos += 12;
    }
    yPos += 10;
  }

  // Terms and conditions
  if (data.terms) {
    doc.fontSize(10).font('Helvetica-Bold').text('Terms & Conditions:', leftMargin, yPos);
    yPos += 14;
    doc.fontSize(8).font('Helvetica').text(data.terms, leftMargin, yPos, {
      width: pageWidth,
      lineGap: 3,
    });
    yPos = doc.y + 15;
  }

  // Signature line
  if (yPos < doc.page.height - 80) {
    const sigY = doc.page.height - 80;
    doc.moveTo(leftMargin + pageWidth - 180, sigY).lineTo(leftMargin + pageWidth, sigY).lineWidth(0.5).stroke('#333333');
    doc.fontSize(9).font('Helvetica').text('Authorized Signature', leftMargin + pageWidth - 180, sigY + 5, { width: 180, align: 'center' });
  }

  // Footer note
  doc.fontSize(8).font('Helvetica').fillColor('#888888')
    .text('This is a computer-generated document.', leftMargin, doc.page.height - 40, { width: pageWidth, align: 'center' });
}

export { generateInvoicePDF };
