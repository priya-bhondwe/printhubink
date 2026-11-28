export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  design_id: string | null;
  quantity: number;
  unit_price: number;
  configuration: {
    productName?: string;
    material?: string;
    width?: number;
    height?: number;
    quantity?: number;
  };
  artwork_snapshot: {
    preview_url?: string;
    design_data?: unknown;
  };
}

export interface Order {
  id: string;
  user_id: string;
  status: string;
  payment_status: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  currency: string;
  created_at: string;
  shipping_address: {
    fullName?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  } | null;
  order_items: OrderItem[];
}

export interface OrderLog {
  id: string;
  order_id: string;
  previous_status: string | null;
  new_status: string;
  created_at: string;
}

export interface Proof {
  id: string;
  order_id: string;
  version: number;
  preview_url: string | null;
  storage_bucket: "artworks" | "proof-artworks";
  artwork_data?: Record<string, unknown>;
  status: string;
  feedback: string | null;
  approved_by?: string | null;
  approved_at: string | null;
  created_at: string | null;
}