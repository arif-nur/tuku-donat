export type ProductCategory =
  | "best-seller"
  | "donat"
  | "box-hemat"
  | "minuman";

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
  isBox?: boolean;
  maxBoxChoices?: number;
  boxFlavorOptions?: string[];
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

export interface Voucher {
  id: string;
  code: string;
  title: string;
  description: string;
  discountAmount: number;
  minPurchase: number;
  validUntil: string;
}

export interface CartItem {
  cartId: string;
  product: Product;
  quantity: number;
  itemKind?: "single" | "bundle";
  bundleSelections?: Record<string, number>;
  selectedVariant?: VariantOption;
  selectedFlavors?: Record<string, number>;
  selectedToppings: ToppingOption[];
  drinkSugar?: "Normal" | "Less Sugar" | "No Sugar";
  drinkIce?: "Normal" | "Less Ice" | "No Ice";
  note?: string;
  unitPrice: number;
  totalPrice: number;
}

export type OrderType = "pickup" | "delivery";
export type PaymentMethod = "qris" | "transfer" | "cash";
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
  customerUid?: string;
  items: CartItem[];
  orderType: OrderType;
  outlet: Outlet;
  pickupTime: string;
  customerName: string;
  customerPhone: string;
  address?: string;
  paymentMethod: PaymentMethod;
  paymentStatus?: "belum_dibayar" | "menunggu_verifikasi" | "sudah_dibayar" | "ditolak" | "tunai";
  subtotal: number;
  deliveryFee: number;
  discount: number;
  voucherCode?: string | null;
  total: number;
  pointsEarned: number;
  status: OrderStatus;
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
  isDemo?: boolean;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  voucherCode?: string;
  bgClass: string;
}
