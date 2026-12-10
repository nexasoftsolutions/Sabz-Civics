import { Buffer } from 'node:buffer';
import process from 'node:process';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const GREEN = rgb(0.11, 0.34, 0.18);
const PALE_GREEN = rgb(0.92, 0.97, 0.93);
const DARK = rgb(0.12, 0.16, 0.13);
const MUTED = rgb(0.38, 0.42, 0.39);
const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;

function htmlEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function pdfText(value) {
  return String(value ?? '')
    .replace(/[×]/g, 'x')
    .replace(/[•–—]/g, '-')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e]/g, '?')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapText(text, font, size, maxWidth) {
  const words = pdfText(text).split(' ').filter(Boolean);
  const lines = [];
  let line = '';

  for (const word of words) {
    let remaining = word;
    while (remaining && font.widthOfTextAtSize(remaining, size) > maxWidth) {
      if (line) {
        lines.push(line);
        line = '';
      }

      let splitAt = 1;
      while (
        splitAt < remaining.length &&
        font.widthOfTextAtSize(remaining.slice(0, splitAt + 1), size) <= maxWidth
      ) {
        splitAt += 1;
      }
      lines.push(remaining.slice(0, splitAt));
      remaining = remaining.slice(splitAt);
    }

    if (!remaining) continue;
    const candidate = line ? `${line} ${remaining}` : remaining;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth) {
      if (line) lines.push(line);
      line = remaining;
    } else {
      line = candidate;
    }
  }

  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function drawWrapped(page, text, x, y, maxWidth, font, size, color, lineGap = 5) {
  const lines = wrapText(text, font, size, maxWidth);
  const lineHeight = size + lineGap;
  lines.forEach((line, index) => {
    page.drawText(line, {
      x,
      y: y - index * lineHeight,
      font,
      size,
      color,
    });
  });
  return y - lines.length * lineHeight;
}

function drawCentered(page, text, y, font, size, color) {
  const safeText = pdfText(text);
  const width = font.widthOfTextAtSize(safeText, size);
  page.drawText(safeText, {
    x: (page.getWidth() - width) / 2,
    y,
    font,
    size,
    color,
  });
}

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function formatAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `PKR ${amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : 'PKR 0.00';
}

function getTrees(order) {
  return Array.isArray(order.trees)
    ? order.trees.map((tree) => ({
        name: tree?.name || 'Tree',
        quantity: Math.max(0, Number(tree?.qty) || 0),
        unitPrice: Number(tree?.price) || 0,
      }))
    : [];
}

async function createCertificatePdf(order) {
  const document = await PDFDocument.create();
  const regularFont = await document.embedFont(StandardFonts.Helvetica);
  const boldFont = await document.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await document.embedFont(StandardFonts.TimesRomanItalic);
  const page = document.addPage([842, 595]);
  const orderCode = order.order_code || order.id;
  const donorName = order.full_name || 'Donor';
  const honoree = order.plant_in_name || donorName;
  const treeSummary = getTrees(order)
    .map((tree) => `${tree.quantity} x ${tree.name}`)
    .join(', ') || 'Tree donation';

  page.drawRectangle({
    x: 28,
    y: 28,
    width: 786,
    height: 539,
    borderColor: GREEN,
    borderWidth: 3,
  });
  page.drawRectangle({
    x: 40,
    y: 40,
    width: 762,
    height: 515,
    borderColor: PALE_GREEN,
    borderWidth: 2,
  });
  drawCentered(page, 'SABZ CIVIC', 510, boldFont, 24, GREEN);
  drawCentered(page, 'CERTIFICATE OF PLANTATION', 465, boldFont, 16, MUTED);
  drawCentered(page, 'Planted in the name of', 414, regularFont, 12, MUTED);
  drawCentered(page, honoree, 377, boldFont, 28, GREEN);
  const occasion = order.occasion ? ` - ${order.occasion}` : '';
  drawCentered(page, `Pledged by ${donorName}${occasion}`, 342, regularFont, 13, DARK);

  let y = 285;
  const certificateFields = [
    ['Trees & quantity', treeSummary],
    ['Union Council', order.union_council || 'Unavailable'],
    ['Order ID', orderCode],
    ['Date', formatDate(order.created_at)],
  ];
  for (const [label, value] of certificateFields) {
    page.drawText(`${label}:`, {
      x: 104,
      y,
      font: boldFont,
      size: 11,
      color: GREEN,
    });
    y = drawWrapped(page, value, 235, y, 500, regularFont, 11, DARK, 3) - 12;
  }

  page.drawLine({
    start: { x: 80, y: 112 },
    end: { x: 762, y: 112 },
    thickness: 1,
    color: PALE_GREEN,
  });
  page.drawText('Tariq Mehmood', {
    x: 620,
    y: 88,
    font: italicFont,
    size: 15,
    color: GREEN,
  });
  page.drawText('Campaign Convenor', {
    x: 620,
    y: 72,
    font: regularFont,
    size: 9,
    color: MUTED,
  });
  drawCentered(page, 'Thank you for helping grow a greener community.', 52, regularFont, 10, MUTED);
  return Buffer.from(await document.save()).toString('base64');
}

async function createReceiptPdf(order) {
  const document = await PDFDocument.create();
  const regularFont = await document.embedFont(StandardFonts.Helvetica);
  const boldFont = await document.embedFont(StandardFonts.HelveticaBold);
  const orderCode = order.order_code || order.id;
  const trees = getTrees(order);
  let page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - 60;

  page.drawText('SABZ CIVIC', {
    x: 48,
    y,
    font: boldFont,
    size: 22,
    color: GREEN,
  });
  y -= 34;
  page.drawText('ORDER RECEIPT', {
    x: 48,
    y,
    font: boldFont,
    size: 15,
    color: DARK,
  });
  page.drawText('PAID', {
    x: PAGE_WIDTH - 93,
    y,
    font: boldFont,
    size: 11,
    color: GREEN,
  });
  y -= 36;

  const details = [
    ['Order ID', orderCode],
    ['Date', formatDate(order.created_at)],
    ['Customer', order.full_name || 'Customer'],
    ['Planting area', [order.tehsil, order.union_council].filter(Boolean).join(' - ') || 'Unavailable'],
    ['Planted for', order.plant_in_name || 'Self'],
  ];
  for (const [label, value] of details) {
    page.drawText(`${label}:`, {
      x: 48,
      y,
      font: boldFont,
      size: 10,
      color: MUTED,
    });
    y = drawWrapped(page, value, 145, y, 400, regularFont, 10, DARK, 3) - 9;
  }

  y -= 8;
  page.drawLine({
    start: { x: 48, y },
    end: { x: PAGE_WIDTH - 48, y },
    thickness: 1,
    color: PALE_GREEN,
  });
  y -= 24;
  page.drawText('ITEM', { x: 48, y, font: boldFont, size: 10, color: MUTED });
  page.drawText('AMOUNT', {
    x: PAGE_WIDTH - 112,
    y,
    font: boldFont,
    size: 10,
    color: MUTED,
  });
  y -= 22;

  const items = trees.length
    ? trees
    : [{ name: 'Tree donation', quantity: 1, unitPrice: Number(order.total_price) || 0 }];
  for (const tree of items) {
    const itemText = `${tree.quantity} x ${tree.name}`;
    const itemAmount = tree.unitPrice * tree.quantity;
    const itemLines = wrapText(itemText, regularFont, 10, 350);
    if (y - itemLines.length * 15 < 95) {
      page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - 60;
      page.drawText('ORDER RECEIPT - CONTINUED', {
        x: 48,
        y,
        font: boldFont,
        size: 14,
        color: GREEN,
      });
      y -= 34;
    }
    y = drawWrapped(page, itemText, 48, y, 350, regularFont, 10, DARK, 5);
    const amountText = formatAmount(itemAmount);
    page.drawText(pdfText(amountText), {
      x: PAGE_WIDTH - 48 - regularFont.widthOfTextAtSize(pdfText(amountText), 10),
      y: y + 5,
      font: regularFont,
      size: 10,
      color: DARK,
    });
    y -= 12;
  }

  y -= 8;
  page.drawLine({
    start: { x: 48, y },
    end: { x: PAGE_WIDTH - 48, y },
    thickness: 1,
    color: PALE_GREEN,
  });
  y -= 27;
  page.drawText('TOTAL PAID', {
    x: 48,
    y,
    font: boldFont,
    size: 12,
    color: GREEN,
  });
  const total = pdfText(formatAmount(order.total_price));
  page.drawText(total, {
    x: PAGE_WIDTH - 48 - boldFont.widthOfTextAtSize(total, 12),
    y,
    font: boldFont,
    size: 12,
    color: GREEN,
  });
  page.drawText('Thank you for supporting local tree planting.', {
    x: 48,
    y: 48,
    font: regularFont,
    size: 9,
    color: MUTED,
  });

  return Buffer.from(await document.save()).toString('base64');
}

export async function sendOrderConfirmationEmail(supabase, orderId) {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.ORDER_EMAIL_FROM;
  if (!apiKey || !sender) {
    throw new Error('Order email requires RESEND_API_KEY and ORDER_EMAIL_FROM.');
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select(
      'id, user_id, order_code, status, full_name, plant_in_name, occasion, union_council, tehsil, trees, total_price, created_at',
    )
    .eq('id', orderId)
    .single();
  if (orderError) throw orderError;
  if (!order || order.status !== 'Paid') {
    throw new Error('Cannot send an order confirmation before payment is marked Paid.');
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.admin.getUserById(order.user_id);
  if (userError) throw userError;
  if (!user?.email) throw new Error('The customer account has no email address.');

  const [certificatePdf, receiptPdf] = await Promise.all([
    createCertificatePdf(order),
    createReceiptPdf(order),
  ]);
  const orderCode = order.order_code || order.id;
  const customerName = order.full_name || 'there';
  const trees = getTrees(order);
  const treeRows = trees.length
    ? trees.map((tree) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #e5eee7">${tree.quantity} x ${htmlEscape(tree.name)}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e5eee7;text-align:right">${htmlEscape(formatAmount(tree.quantity * tree.unitPrice))}</td>
        </tr>`).join('')
    : '<tr><td colspan="2" style="padding:10px 12px">Tree donation</td></tr>';
  const html = `
    <div style="background:#f5f8f5;padding:28px 12px;font-family:Arial,sans-serif;color:#202820">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2ebe4;border-radius:16px;overflow:hidden">
        <div style="background:#1c5b2b;padding:24px 28px;color:#ffffff">
          <div style="font-size:22px;font-weight:700">Sabz Civic</div>
          <div style="margin-top:8px;font-size:14px">Your order is confirmed</div>
        </div>
        <div style="padding:28px">
          <p style="font-size:16px">Hello ${htmlEscape(customerName)},</p>
          <p style="line-height:1.6">Your payment has been received and your tree order is confirmed. Your plantation certificate and order receipt are attached as PDF files.</p>
          <p style="margin:22px 0 8px"><strong>Order ID:</strong> ${htmlEscape(orderCode)}</p>
          <p style="margin:0 0 18px"><strong>Planting area:</strong> ${htmlEscape([order.tehsil, order.union_council].filter(Boolean).join(' - ') || 'Unavailable')}</p>
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <thead><tr style="background:#eef6ef"><th style="padding:10px 12px;text-align:left">Trees</th><th style="padding:10px 12px;text-align:right">Amount</th></tr></thead>
            <tbody>${treeRows}</tbody>
            <tfoot><tr><td style="padding:14px 12px;font-weight:700">Total paid</td><td style="padding:14px 12px;text-align:right;font-weight:700">${htmlEscape(formatAmount(order.total_price))}</td></tr></tfoot>
          </table>
          <p style="margin:24px 0 0;line-height:1.6">Thank you for helping grow a greener community.</p>
          <p style="margin:18px 0 0;color:#637067;font-size:12px">Sabz Civic</p>
        </div>
      </div>
    </div>`;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `order-confirmation/${order.id}`,
    },
    body: JSON.stringify({
      from: sender,
      to: [user.email],
      subject: `Your Sabz Civic order ${orderCode} is confirmed`,
      html,
      attachments: [
        {
          filename: `Sabz-Civic-Plantation-Certificate-${orderCode}.pdf`,
          content: certificatePdf,
        },
        {
          filename: `Sabz-Civic-Order-Receipt-${orderCode}.pdf`,
          content: receiptPdf,
        },
      ],
    }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    const detail = result?.message || result?.error;
    throw new Error(
      `Resend could not deliver the order email (HTTP ${response.status})${detail ? `: ${detail}` : ''}.`,
    );
  }

  console.log('Order confirmation email accepted by Resend:', order.id);
}
