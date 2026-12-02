export type CartItem = {
  /** unique per product + size + colour */
  key: string;
  productId: number;
  slug: string;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
};

export type ReceiptItem = {
  productName: string;
  size: string;
  color: string;
  quantity: number;
  image?: string | null;
};

export type ReceiptOrder = {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  notes: string | null;
  paymentMethod: "cod" | "advance";
  itemCount: number;
  status: string;
  createdAt: string;
};

export type CartLineInput = ReceiptItem & {
  productId?: number | null;
  productSlug?: string | null;
};
