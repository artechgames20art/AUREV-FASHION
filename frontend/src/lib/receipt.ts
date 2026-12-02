import { BRAND, formatPaymentMethod } from "@/lib/site";
import type { ReceiptItem, ReceiptOrder } from "@/lib/types";

function pad(n: number) {
  return n < 10 ? `0${n}` : String(n);
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${pad(d.getDate())} ${d.toLocaleString("en-GB", { month: "short" })} ${d.getFullYear()}, ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

/** Full order receipt as plain text — used for WhatsApp + clipboard. */
export function buildReceiptMessage(order: ReceiptOrder, items: ReceiptItem[]) {
  const lines: string[] = [];
  lines.push(`🛍️ *${BRAND.name} FASHION — ORDER RECEIPT*`);
  lines.push("");
  lines.push(`*Order No:* ${order.orderNumber}`);
  lines.push(`*Date:* ${formatDate(order.createdAt)}`);
  lines.push(`*Status:* ${order.status.toUpperCase()} ✅`);
  lines.push(`*Total Pieces:* ${order.itemCount}`);
  lines.push("");
  lines.push("*— CUSTOMER DETAILS —*");
  lines.push(`👤 Name: ${order.customerName}`);
  lines.push(`📱 Phone / WhatsApp: ${order.phone}`);
  lines.push(`🏠 Delivery Address: ${order.address}`);
  lines.push(`🏙️ City: ${order.city}`);
  if (order.notes && order.notes.trim()) lines.push(`📝 Notes: ${order.notes.trim()}`);
  lines.push("");
  lines.push(`*— ORDERED ITEMS (${items.length}) —*`);
  items.forEach((item, i) => {
    lines.push(`${i + 1}. ${item.productName}`);
    lines.push(`    Size: ${item.size}  |  Colour: ${item.color}  |  Qty: ${item.quantity}`);
  });
  lines.push("");
  lines.push("*— PAYMENT —*");
  lines.push(`💰 Method: ${formatPaymentMethod(order.paymentMethod)}`);
  if (order.paymentMethod === "advance") {
    lines.push("🏦 Bank / wallet details will be shared by the AUREV team on WhatsApp.");
  } else {
    lines.push("🚚 Please keep the cash ready at the delivery address.");
  }
  lines.push("");
  lines.push("_Prices are shared privately by the AUREV team — no prices are shown online._");
  lines.push("");
  lines.push(`🤝 Thank you for choosing ${BRAND.name}. ${BRAND.tagline}`);
  return lines.join("\n");
}

/** WhatsApp deep link that opens the store number with the receipt pre-filled. */
export function whatsappReceiptLink(order: ReceiptOrder, items: ReceiptItem[]) {
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(buildReceiptMessage(order, items))}`;
}

export function whatsappContactLink(text = `Assalam o Alaikum ${BRAND.name}! I want to know more about your collection.`) {
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;
}
