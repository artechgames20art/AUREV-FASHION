// AUREV FASHION — order generation, receipt building and WhatsApp integration
const config = require('./config');

// Generate a unique order ID: AUREV-<YYYYMMDD>-<random>
function generateOrderId() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `AUREV-${ymd}-${rand}`;
}

function formatDate(d = new Date()) {
  return d.toLocaleString('en-GB', {
    year: 'numeric', month: 'long', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  });
}

// Build the professional order receipt text
function buildReceiptText(order) {
  const line = '━'.repeat(46);
  const rows = [
    line,
    '        ✦  A U R E V   F A S H I O N  ✦',
    line,
    '       ORDER REQUEST RECEIPT',
    line,
    `Order ID        : ${order.order_id}`,
    `Order Date      : ${formatDate(new Date(order.created_at + 'Z'))}`,
    `Status          : ${order.status === 'pending' ? 'PENDING CONFIRMATION' : order.status.toUpperCase()}`,
    `Payment Method  : ${order.payment_method}`,
    line,
    'CUSTOMER',
    `Full Name       : ${order.customer_name}`,
    `Mobile Number   : ${order.mobile}`,
    `WhatsApp Number : ${order.whatsapp || order.mobile}`,
    line,
    'DELIVERY',
    `Address         : ${order.address}`,
    `City            : ${order.city}`,
    order.postal_code ? `Postal Code     : ${order.postal_code}` : '',
    order.instructions ? `Instructions    : ${order.instructions}` : '',
    line,
    'ORDERED PRODUCTS',
  ].filter(Boolean);

  let totalQty = 0;
  order.items.forEach((it, i) => {
    totalQty += it.quantity;
    const color = it.color ? ` · ${it.color}` : '';
    const size = it.size ? ` · ${it.size}` : '';
    rows.push(`${i + 1}. ${it.name}`);
    rows.push(`   Qty: ${it.quantity}${size}${color}`);
  });
  rows.push(line);
  rows.push(`Total Items    : ${totalQty}`);
  rows.push('');
  rows.push('Thank you for your order. Our team will confirm');
  rows.push('this order shortly via WhatsApp.');
  rows.push(line);
  rows.push('       ONLY FOR MILLIONAIRES');
  rows.push('   Style That Speaks Before You Do.');
  rows.push(line);
  return rows.join('\n');
}

// Build the WhatsApp wa.me link with prefilled text
function buildWhatsAppLink(order) {
  const text = buildReceiptText(order);
  const msg = `*NEW ORDER REQUEST — AUREV FASHION*\n\n` + text;
  const url = `${config.whatsapp.baseUrl}${config.whatsapp.number}?text=${encodeURIComponent(msg)}`;
  return { url, text };
}

module.exports = { generateOrderId, formatDate, buildReceiptText, buildWhatsAppLink };
