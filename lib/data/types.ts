export type UserRole = "reader" | "poet" | "admin";

export type PoemStatus =
  | "draft"
  | "submitted"
  | "approved"
  | "rejected"
  | "published";

export type BookStatus = "pending" | "approved" | "rejected";

export type OrderStatus =
  | "pending"
  | "payment_review"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "jazzcash" | "easypaisa" | "bank_transfer";

export type PayoutStatus = "requested" | "paid" | "rejected";

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  full_name_en: string;
  role: UserRole;
  bio: string;
  bio_en: string;
  city: string;
  city_en: string;
  followers_count: number;
  poems_count: number;
  books_count: number;
  is_founder?: boolean;
  avatar_url?: string | null;
}

export interface Category {
  id: string;
  slug: string;
  name_ur: string;
  name_en: string;
}

export interface Poem {
  id: string;
  slug: string;
  author_id: string;
  category_id: string;
  title: string;
  excerpt: string;
  body: string;
  tags: string[];
  reading_minutes: number;
  likes_count: number;
  status: PoemStatus;
  is_featured: boolean;
  is_daily?: boolean;
  book_id?: string | null;
  created_at: string;
}

export interface PoemComment {
  id: string;
  poem_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

export interface Book {
  id: string;
  slug: string;
  seller_id: string;
  title: string;
  subtitle?: string;
  description: string;
  price_pkr: number;
  stock: number;
  pages: number;
  binding: string;
  cover_color: string;
  cover_url?: string | null;
  category_slug: string;
  status: BookStatus;
  is_featured: boolean;
  is_owner_book?: boolean;
  edition: string;
  rating: number;
  reviews_count: number;
  delivery_note: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  buyer_id: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  shipping_address: string;
  city: string;
  postal_code: string;
  payment_method: PaymentMethod;
  transaction_id?: string;
  subtotal_pkr: number;
  shipping_pkr: number;
  total_pkr: number;
  status: OrderStatus;
  created_at: string;
}

export interface Payout {
  id: string;
  poet_id: string;
  amount_pkr: number;
  account_details: string;
  status: PayoutStatus;
  created_at: string;
}

export interface PlatformSettings {
  commission_percent: number;
  shipping_fee_pkr: number;
  min_payout_pkr: number;
}

export interface AuditLogEntry {
  id: string;
  actor_name: string;
  action: string;
  target: string;
  created_at: string;
}
