export type ProductCategory = "best-seller" | "donat" | "minuman";

export interface ToppingOption {
  id: string;
  name: string;
  price: number;
}

export interface VariantOption {
  id: string;
  name: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: ProductCategory;
  image: string;
  isFavorite?: boolean;
  isAvailable: boolean;
  stock: number;
  variants?: VariantOption[];
  toppings: ToppingOption[];
  isDrink?: boolean;
}

export interface Outlet {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  openHours: string;
  isOpen: boolean;
  whatsappNumber: string;
}

export interface CartItem {
  cartId: string;
  product: Product;
  quantity: number;
  itemKind?: "single" | "bundle";
  bundleSelections?: Record<string, number>;
  selectedVariant?: VariantOption;
  selectedToppings: ToppingOption[];
  drinkSugar?: "Normal" | "Less Sugar" | "No Sugar";
  drinkIce?: "Normal" | "Less Ice" | "No Ice";
  note?: string;
  unitPrice: number;
  totalPrice: number;
}

export type OrderType = "pickup" | "delivery";
export type PaymentMethod = "qris" | "transfer" | "cash";
export type PaymentStatus =
  | "belum_dibayar"
  | "menunggu_verifikasi"
  | "sudah_dibayar"
  | "ditolak";

export type OrderStatus =
  | "menunggu"
  | "menunggu_pembayaran"
  | "menunggu_verifikasi"
  | "disiapkan"
  | "siap"
  | "selesai"
  | "dibatalkan";

export type MenuLayoutMode = "grid" | "list";

export interface Order {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerEmail?: string | null;
  items: CartItem[];
  orderType: OrderType;
  outlet: Outlet;
  pickupDate: string;
  pickupTime: string;
  customerName: string;
  customerPhone: string;
  address?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentProof?: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  pointsEarned: number;
  status: OrderStatus;
  stockRestored?: boolean;
  createdAt: string;
}

export type MemberTier = "Manis" | "Lumer" | "Sultan";

export interface PointHistoryItem {
  id: string;
  title: string;
  points: number;
  date: string;
}

export interface MemberProfile {
  name: string;
  phone: string;
  points: number;
  tier: MemberTier;
  memberCode: string;
  pointHistory: PointHistoryItem[];
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  phone?: string;
  registeredAt?: string;
  isDemo?: boolean;
}

export interface CustomerRecord {
  uid: string;
  name: string;
  email: string | null;
  phone: string;
  registeredAt: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  image: string;
  bgClass: string;
}
