export const BRAND = {
  name: "AUREV",
  tagline: "Style That Speaks Before You Do.",
  claim: "Only For Millionaires",
  collection: "Premium Collection",
  /** Owner / store WhatsApp number — every confirmed order receipt is sent here. */
  whatsapp: "923706949224",
  whatsappDisplay: "+92 370 6949224",
  email: "care@aurev.fashion",
  hours: "Mon – Sun · 10:00 AM – 11:00 PM (PKT)",
};

export const NAV_LINKS = [
  { label: "Men", href: "/collection/men" },
  { label: "Women", href: "/collection/women" },
  { label: "Casual", href: "/collection/casual" },
  { label: "Winter", href: "/collection/winter" },
];

export const PAYMENT_METHODS = [
  {
    id: "cod",
    title: "Cash on Delivery",
    emoji: "🚚",
    copy: "Pay in cash when your AUREV parcel reaches your doorstep.",
  },
  {
    id: "advance",
    title: "Advance Payment",
    emoji: "💳",
    copy: "Pay upfront — bank / wallet details are shared on WhatsApp after you confirm.",
  },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

export function formatPaymentMethod(method: string) {
  if (method === "advance") return "Advance Payment 💳";
  if (method === "cod") return "Cash on Delivery 🚚";
  return method;
}
