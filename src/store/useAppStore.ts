"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  INITIAL_DONUT_FLAVORS,
  INITIAL_PRODUCTS,
  OUTLETS,
  VOUCHERS,
} from "@/data/mockData";
import { getTierInfo } from "@/lib/utils";
import {
  syncOrderToSupabase,
  syncProductStockToSupabase,
  updateOrderStatusInSupabase,
} from "@/lib/supabase";
import {
  AuthUser,
  CartItem,
  MemberProfile,
  MenuLayoutMode,
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  Product,
} from "@/types";

interface CreateOrderInput {
  pickupTime: string;
  customerName: string;
  customerPhone: string;
  address?: string;
  paymentMethod: PaymentMethod;
}

interface AppState {
  authUser: AuthUser | null;
  authReady: boolean;
  products: Product[];
  donutFlavors: string[];
  menuLayout: MenuLayoutMode;
  orderType: OrderType;
  selectedOutletId: string;
  cart: CartItem[];
  appliedVoucherCode: string | null;
  orders: Order[];
  member: MemberProfile;

  setAuthUser: (user: AuthUser | null) => void;
  setAuthReady: (ready: boolean) => void;
  logoutUser: () => void;
  setMenuLayout: (layout: MenuLayoutMode) => void;
  setOrderType: (type: OrderType) => void;
  setSelectedOutlet: (outletId: string) => void;
  addToCart: (item: Omit<CartItem, "cartId">) => void;
  updateCartQty: (cartId: string, delta: number) => void;
  removeFromCart: (cartId: string) => void;
  clearCart: () => void;
  applyVoucher: (code: string | null) => { ok: boolean; message: string };
  createOrder: (input: CreateOrderInput) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  reorderFromHistory: (orderId: string) => void;
  updateMemberProfile: (name: string, phone: string) => void;

  // Admin actions
  toggleProductAvailability: (productId: string) => void;
  updateProductStock: (productId: string, stock: number) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  addDonutFlavor: (flavor: string) => void;
  removeDonutFlavor: (flavor: string) => void;
}

const DEFAULT_MEMBER: MemberProfile = {
  name: "Sobat Donat",
  phone: "0882017611306",
  points: 180,
  tier: "Lumer",
  memberCode: "TKD-8824-LUMER",
  pointHistory: [
    {
      id: "ph-welcome",
      title: "Bonus Gabung Member tuku.donat",
      points: 100,
      date: "2026-12-01",
    },
    {
      id: "ph-first",
      title: "Reward Transaksi Pertama",
      points: 80,
      date: "2026-12-05",
    },
  ],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      authUser: null,
      authReady: false,
      products: INITIAL_PRODUCTS,
      donutFlavors: INITIAL_DONUT_FLAVORS,
      menuLayout: "grid",
      orderType: "pickup",
      selectedOutletId: OUTLETS[0].id,
      cart: [],
      appliedVoucherCode: null,
      orders: [],
      member: DEFAULT_MEMBER,

      setAuthUser: (authUser) =>
        set((state) => ({
          authUser,
          member: authUser
            ? {
                ...state.member,
                name: authUser.displayName || state.member.name,
                phone: authUser.phone || state.member.phone,
                memberCode: `TKD-${authUser.uid.slice(0, 4).toUpperCase()}`,
              }
            : state.member,
        })),

      setAuthReady: (authReady) => set({ authReady }),

      logoutUser: () => set({ authUser: null }),

      setMenuLayout: (menuLayout) => set({ menuLayout }),

      setOrderType: (orderType) => set({ orderType }),

      setSelectedOutlet: (selectedOutletId) => set({ selectedOutletId }),

      addToCart: (newItem) =>
        set((state) => {
          const cartId = `${newItem.product.id}-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}`;
          return {
            cart: [...state.cart, { ...newItem, cartId }],
          };
        }),

      updateCartQty: (cartId, delta) =>
        set((state) => {
          const updated = state.cart
            .map((item) => {
              if (item.cartId !== cartId) return item;
              const nextQty = item.quantity + delta;
              if (nextQty <= 0) return null;
              return {
                ...item,
                quantity: nextQty,
                totalPrice: item.unitPrice * nextQty,
              };
            })
            .filter((item): item is CartItem => item !== null);
          return { cart: updated };
        }),

      removeFromCart: (cartId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.cartId !== cartId),
        })),

      clearCart: () => set({ cart: [], appliedVoucherCode: null }),

      applyVoucher: (code) => {
        if (!code) {
          set({ appliedVoucherCode: null });
          return { ok: true, message: "Voucher dilepas." };
        }
        const normalized = code.trim().toUpperCase();
        const voucher = VOUCHERS.find((v) => v.code === normalized);
        if (!voucher) {
          return { ok: false, message: "Kode voucher tidak ditemukan." };
        }
        const subtotal = get().cart.reduce(
          (sum, item) => sum + item.totalPrice,
          0
        );
        if (subtotal < voucher.minPurchase) {
          return {
            ok: false,
            message: `Minimal belanja Rp${voucher.minPurchase.toLocaleString(
              "id-ID"
            )} untuk pakai ${voucher.code}.`,
          };
        }
        set({ appliedVoucherCode: voucher.code });
        return {
          ok: true,
          message: `Voucher ${voucher.code} berhasil dipakai!`,
        };
      },

      createOrder: (input) => {
        const state = get();
        if (state.cart.length === 0) return null;

        const outlet =
          OUTLETS.find((o) => o.id === state.selectedOutletId) || OUTLETS[0];
        const subtotal = state.cart.reduce((sum, i) => sum + i.totalPrice, 0);
        const deliveryFee = state.orderType === "delivery" ? 10000 : 0;

        const voucher = state.appliedVoucherCode
          ? VOUCHERS.find((v) => v.code === state.appliedVoucherCode)
          : undefined;
        const discount =
          voucher && subtotal >= voucher.minPurchase
            ? voucher.discountAmount
            : 0;

        const total = Math.max(0, subtotal + deliveryFee - discount);
        const pointsEarned = Math.max(5, Math.floor(total / 2000));
        const orderNumber = `TKD-${Math.floor(1000 + Math.random() * 9000)}`;

        const newOrder: Order = {
          id: `ord-${Date.now()}`,
          orderNumber,
          items: state.cart,
          orderType: state.orderType,
          outlet,
          pickupTime: input.pickupTime,
          customerName: input.customerName || state.member.name,
          customerPhone: input.customerPhone || state.member.phone,
          address: input.address,
          paymentMethod: input.paymentMethod,
          subtotal,
          deliveryFee,
          discount,
          voucherCode: discount > 0 ? voucher?.code : null,
          total,
          pointsEarned,
          status: "menunggu",
          createdAt: new Date().toISOString(),
        };

        const nextPoints = state.member.points + pointsEarned;
        const nextTier = getTierInfo(nextPoints).tier;

        set((prev) => ({
          orders: [newOrder, ...prev.orders],
          cart: [],
          appliedVoucherCode: null,
          member: {
            ...prev.member,
            name: input.customerName || prev.member.name,
            phone: input.customerPhone || prev.member.phone,
            points: nextPoints,
            tier: nextTier,
            pointHistory: [
              {
                id: `ph-${Date.now()}`,
                title: `Order ${orderNumber}`,
                points: pointsEarned,
                date: new Date().toISOString().slice(0, 10),
              },
              ...prev.member.pointHistory,
            ],
          },
        }));

        void syncOrderToSupabase(newOrder);
        return newOrder;
      },

      updateOrderStatus: (orderId, status) => {
        set((state) => ({
          orders: state.orders.map((ord) =>
            ord.id === orderId ? { ...ord, status } : ord
          ),
        }));
        void updateOrderStatusInSupabase(orderId, status);
      },

      reorderFromHistory: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return;
        const clonedItems: CartItem[] = order.items.map((item) => ({
          ...item,
          cartId: `${item.product.id}-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
        }));
        set({
          cart: clonedItems,
          orderType: order.orderType,
          selectedOutletId: order.outlet.id,
        });
      },

      updateMemberProfile: (name, phone) =>
        set((state) => ({
          member: {
            ...state.member,
            name: name.trim() || state.member.name,
            phone: phone.trim() || state.member.phone,
          },
        })),

      toggleProductAvailability: (productId) => {
        let updatedTarget: Product | undefined;
        set((state) => ({
          products: state.products.map((p) => {
            if (p.id !== productId) return p;
            updatedTarget = { ...p, isAvailable: !p.isAvailable };
            return updatedTarget;
          }),
        }));
        if (updatedTarget) {
          void syncProductStockToSupabase(updatedTarget);
        }
      },

      updateProductStock: (productId, stock) => {
        const safeStock = Math.max(0, stock);
        let updatedTarget: Product | undefined;
        set((state) => ({
          products: state.products.map((p) => {
            if (p.id !== productId) return p;
            updatedTarget = {
              ...p,
              stock: safeStock,
              isAvailable: safeStock > 0,
            };
            return updatedTarget;
          }),
        }));
        if (updatedTarget) {
          void syncProductStockToSupabase(updatedTarget);
        }
      },

      updateProduct: (productId, patch) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, ...patch } : p
          ),
        })),

      addProduct: (product) =>
        set((state) => ({
          products: [product, ...state.products],
        })),

      deleteProduct: (productId) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== productId),
        })),

      addDonutFlavor: (flavor) => {
        const trimmed = flavor.trim();
        if (!trimmed) return;
        set((state) => {
          if (state.donutFlavors.includes(trimmed)) return state;
          const nextFlavors = [...state.donutFlavors, trimmed];
          return {
            donutFlavors: nextFlavors,
            products: state.products.map((p) =>
              p.isBox ? { ...p, boxFlavorOptions: nextFlavors } : p
            ),
          };
        });
      },

      removeDonutFlavor: (flavor) =>
        set((state) => {
          const nextFlavors = state.donutFlavors.filter((f) => f !== flavor);
          return {
            donutFlavors: nextFlavors,
            products: state.products.map((p) =>
              p.isBox ? { ...p, boxFlavorOptions: nextFlavors } : p
            ),
          };
        }),
    }),
    {
      name: "tuku-donat-storage-v2",
    }
  )
);
