"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  BUNDLE_DONUT_COUNT,
  BUNDLE_PRICE,
  INITIAL_PRODUCTS,
  OUTLETS,
} from "@/data/mockData";
import { getTierInfo } from "@/lib/utils";
import {
  syncOrderToSupabase,
  syncProductStockToSupabase,
  updateOrderStatusInSupabase,
  updatePaymentStatusInSupabase,
  upsertCustomerToSupabase,
} from "@/lib/supabase";
import {
  AuthUser,
  CartItem,
  CustomerRecord,
  MemberProfile,
  MenuLayoutMode,
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  Product,
} from "@/types";

interface CreateOrderInput {
  pickupDate: string;
  pickupTime: string;
  customerName: string;
  customerPhone: string;
  address?: string;
  paymentMethod: PaymentMethod;
  paymentProof?: string;
}

interface AppState {
  authUser: AuthUser | null;
  authReady: boolean;
  customers: CustomerRecord[];
  products: Product[];
  menuLayout: MenuLayoutMode;
  orderType: OrderType;
  selectedOutletId: string;
  cart: CartItem[];
  orders: Order[];
  member: MemberProfile;

  setAuthUser: (user: AuthUser | null) => void;
  setAuthReady: (ready: boolean) => void;
  logoutUser: () => void;
  setMenuLayout: (layout: MenuLayoutMode) => void;
  setOrderType: (type: OrderType) => void;
  setSelectedOutlet: (outletId: string) => void;
  addToCart: (item: Omit<CartItem, "cartId">) => void;
  addBundleToCart: (
    selections: Record<string, number>,
    quantity?: number
  ) => boolean;
  updateCartQty: (cartId: string, delta: number) => boolean;
  removeFromCart: (cartId: string) => void;
  clearCart: () => void;
  createOrder: (
    input: CreateOrderInput
  ) => { ok: true; order: Order } | { ok: false; error: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updatePaymentStatus: (orderId: string, paymentStatus: PaymentStatus) => void;
  reorderFromHistory: (orderId: string) => void;
  updateMemberProfile: (name: string, phone: string) => void;

  // Admin actions
  toggleProductAvailability: (productId: string) => void;
  updateProductStock: (productId: string, stock: number) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
}

const DEFAULT_MEMBER: MemberProfile = {
  name: "Sobat Donat",
  phone: "0882017611306",
  points: 0,
  tier: "Manis",
  memberCode: "TKD-GUEST",
  pointHistory: [],
};

function sanitizeProducts(products: Product[]): Product[] {
  const cleaned = products.filter(
    (p) =>
      p.id !== "box-isi-6" &&
      p.id !== "box-isi-12" &&
      (p.category as string) !== "box-hemat"
  );
  return cleaned.length > 0 ? cleaned : INITIAL_PRODUCTS;
}

function getReservedQtyForProduct(
  cart: CartItem[],
  productId: string,
  excludeCartId?: string
): number {
  return cart.reduce((sum, item) => {
    if (excludeCartId && item.cartId === excludeCartId) return sum;
    if (item.itemKind === "bundle" && item.bundleSelections) {
      return sum + (item.bundleSelections[productId] ?? 0) * item.quantity;
    }
    if (item.itemKind !== "bundle" && item.product.id === productId) {
      return sum + item.quantity;
    }
    return sum;
  }, 0);
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      authUser: null,
      authReady: false,
      customers: [],
      products: INITIAL_PRODUCTS,
      menuLayout: "grid",
      orderType: "pickup",
      selectedOutletId: OUTLETS[0].id,
      cart: [],
      orders: [],
      member: DEFAULT_MEMBER,

      setAuthUser: (authUser) =>
        set((state) => {
          if (!authUser) {
            return { authUser: null };
          }
          const existing = state.customers.find((c) => c.uid === authUser.uid);
          const customerRecord: CustomerRecord = existing
            ? {
                ...existing,
                name: authUser.displayName || existing.name,
                email: authUser.email ?? existing.email,
                phone: authUser.phone || existing.phone,
              }
            : {
                uid: authUser.uid,
                name: authUser.displayName || state.member.name || "Sobat Donat",
                email: authUser.email,
                phone: authUser.phone || "",
                registeredAt:
                  authUser.registeredAt || new Date().toISOString(),
              };

          const nextCustomers = existing
            ? state.customers.map((c) =>
                c.uid === authUser.uid ? customerRecord : c
              )
            : [customerRecord, ...state.customers];

          void upsertCustomerToSupabase(customerRecord);

          return {
            authUser,
            customers: nextCustomers,
            member: {
              ...state.member,
              name: customerRecord.name,
              phone: customerRecord.phone || state.member.phone,
              memberCode: `TKD-${authUser.uid.slice(0, 4).toUpperCase()}`,
            },
          };
        }),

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

      addBundleToCart: (selections, quantity = 1) => {
        const state = get();
        const safeQty = Math.max(1, quantity);
        const totalSelections = Object.values(selections).reduce(
          (sum, count) => sum + count,
          0
        );
        if (totalSelections !== BUNDLE_DONUT_COUNT) return false;

        for (const [productId, count] of Object.entries(selections)) {
          if (count <= 0) continue;
          const prod = state.products.find((p) => p.id === productId);
          const alreadyReserved = getReservedQtyForProduct(
            state.cart,
            productId
          );
          if (
            !prod ||
            !prod.isAvailable ||
            alreadyReserved + count * safeQty > prod.stock
          ) {
            return false;
          }
        }

        const firstSelectedId = Object.keys(selections).find(
          (id) => selections[id] > 0
        );
        const firstProduct = state.products.find(
          (p) => p.id === firstSelectedId
        );

        const bundleProduct: Product = {
          id: "bundle-10k",
          name: "Paket Bundling 10K (3 Donat)",
          description: "Pilih tepat 3 varian donat bebas hanya Rp10.000.",
          price: BUNDLE_PRICE,
          category: "donat",
          image:
            firstProduct?.image ||
            INITIAL_PRODUCTS[0]?.image ||
            "/images/donat-coklat-lumer.svg",
          isAvailable: true,
          stock: 999,
          toppings: [],
        };

        const cartId = `bundle-10k-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 6)}`;
        set({
          cart: [
            ...state.cart,
            {
              cartId,
              product: bundleProduct,
              quantity: safeQty,
              itemKind: "bundle",
              bundleSelections: selections,
              selectedToppings: [],
              unitPrice: BUNDLE_PRICE,
              totalPrice: BUNDLE_PRICE * safeQty,
            },
          ],
        });
        return true;
      },

      updateCartQty: (cartId, delta) => {
        const state = get();
        const target = state.cart.find((item) => item.cartId === cartId);
        if (!target) return false;

        const nextQty = target.quantity + delta;
        if (nextQty <= 0) {
          set({
            cart: state.cart.filter((item) => item.cartId !== cartId),
          });
          return true;
        }

        if (delta > 0) {
          if (target.itemKind === "bundle" && target.bundleSelections) {
            for (const [productId, count] of Object.entries(
              target.bundleSelections
            )) {
              const prod = state.products.find((p) => p.id === productId);
              const otherReserved = getReservedQtyForProduct(
                state.cart,
                productId,
                cartId
              );
              if (
                !prod ||
                !prod.isAvailable ||
                otherReserved + count * nextQty > prod.stock
              ) {
                return false;
              }
            }
          } else {
            const prod = state.products.find((p) => p.id === target.product.id);
            const otherReserved = getReservedQtyForProduct(
              state.cart,
              target.product.id,
              cartId
            );
            if (
              !prod ||
              !prod.isAvailable ||
              otherReserved + nextQty > prod.stock
            ) {
              return false;
            }
          }
        }

        set({
          cart: state.cart.map((item) =>
            item.cartId === cartId
              ? {
                  ...item,
                  quantity: nextQty,
                  totalPrice: item.unitPrice * nextQty,
                }
              : item
          ),
        });
        return true;
      },

      removeFromCart: (cartId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.cartId !== cartId),
        })),

      clearCart: () => set({ cart: [] }),

      createOrder: (input) => {
        const state = get();
        if (state.cart.length === 0) {
          return { ok: false, error: "Keranjang kosong." };
        }
        if (!state.authUser) {
          return { ok: false, error: "Silakan login terlebih dahulu." };
        }

        // Hitung total kebutuhan stok per varian (gabungan satuan + bundling)
        const demandByProduct: Record<string, number> = {};
        for (const item of state.cart) {
          if (item.itemKind === "bundle" && item.bundleSelections) {
            for (const [productId, count] of Object.entries(
              item.bundleSelections
            )) {
              demandByProduct[productId] =
                (demandByProduct[productId] || 0) + count * item.quantity;
            }
          } else {
            demandByProduct[item.product.id] =
              (demandByProduct[item.product.id] || 0) + item.quantity;
          }
        }

        for (const [productId, neededQty] of Object.entries(demandByProduct)) {
          const product = state.products.find((p) => p.id === productId);
          if (!product || !product.isAvailable || product.stock < neededQty) {
            return {
              ok: false,
              error: `Stok ${
                product?.name || "produk"
              } tidak mencukupi (dibutuhkan ${neededQty}, tersedia ${
                product?.stock ?? 0
              }).`,
            };
          }
        }

        const outlet =
          OUTLETS.find((o) => o.id === state.selectedOutletId) || OUTLETS[0];
        const subtotal = state.cart.reduce((sum, i) => sum + i.totalPrice, 0);
        const deliveryFee = state.orderType === "delivery" ? 10000 : 0;
        const total = Math.max(0, subtotal + deliveryFee);
        const pointsEarned = Math.max(5, Math.floor(total / 2000));
        const orderNumber = `TKD-${Math.floor(1000 + Math.random() * 9000)}`;

        const hasProof = Boolean(input.paymentProof?.trim());
        const paymentStatus: PaymentStatus =
          input.paymentMethod === "cash"
            ? "belum_dibayar"
            : hasProof
            ? "menunggu_verifikasi"
            : "belum_dibayar";

        const initialOrderStatus: OrderStatus =
          input.paymentMethod === "cash"
            ? "menunggu"
            : hasProof
            ? "menunggu_verifikasi"
            : "menunggu_pembayaran";

        const newOrder: Order = {
          id: `ord-${Date.now()}`,
          orderNumber,
          customerUid: state.authUser.uid,
          customerEmail: state.authUser.email,
          items: state.cart,
          orderType: state.orderType,
          outlet,
          pickupDate: input.pickupDate,
          pickupTime: input.pickupTime,
          customerName: input.customerName || state.member.name,
          customerPhone: input.customerPhone || state.member.phone,
          address: input.address,
          paymentMethod: input.paymentMethod,
          paymentStatus,
          paymentProof: input.paymentProof?.trim() || undefined,
          subtotal,
          deliveryFee,
          total,
          pointsEarned,
          status: initialOrderStatus,
          stockRestored: false,
          createdAt: new Date().toISOString(),
        };

        const nextPoints = state.member.points + pointsEarned;
        const nextTier = getTierInfo(nextPoints).tier;

        const updatedCustomers = state.customers.map((c) =>
          c.uid === state.authUser?.uid
            ? {
                ...c,
                name: newOrder.customerName,
                phone: newOrder.customerPhone,
              }
            : c
        );

        set((prev) => ({
          orders: [newOrder, ...prev.orders],
          customers: updatedCustomers,
          cart: [],
          products: prev.products.map((product) => {
            const soldQty = demandByProduct[product.id] || 0;
            if (soldQty <= 0) return product;
            const stock = Math.max(0, product.stock - soldQty);
            return {
              ...product,
              stock,
              isAvailable: stock > 0,
            };
          }),
          member: {
            ...prev.member,
            name: newOrder.customerName,
            phone: newOrder.customerPhone,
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

        for (const product of get().products) {
          if (demandByProduct[product.id]) {
            void syncProductStockToSupabase(product);
          }
        }
        void syncOrderToSupabase(newOrder);
        return { ok: true, order: newOrder };
      },

      updateOrderStatus: (orderId, status) => {
        const state = get();
        const targetOrder = state.orders.find((o) => o.id === orderId);
        if (!targetOrder) return;

        const shouldRestoreStock =
          status === "dibatalkan" && !targetOrder.stockRestored;

        const restoreByProduct: Record<string, number> = {};
        if (shouldRestoreStock) {
          for (const item of targetOrder.items) {
            if (item.itemKind === "bundle" && item.bundleSelections) {
              for (const [productId, count] of Object.entries(
                item.bundleSelections
              )) {
                restoreByProduct[productId] =
                  (restoreByProduct[productId] || 0) + count * item.quantity;
              }
            } else {
              restoreByProduct[item.product.id] =
                (restoreByProduct[item.product.id] || 0) + item.quantity;
            }
          }
        }

        set((prev) => ({
          orders: prev.orders.map((ord) =>
            ord.id === orderId
              ? {
                  ...ord,
                  status,
                  stockRestored: shouldRestoreStock ? true : ord.stockRestored,
                }
              : ord
          ),
          products: shouldRestoreStock
            ? prev.products.map((product) => {
                const addQty = restoreByProduct[product.id] || 0;
                if (addQty <= 0) return product;
                const stock = product.stock + addQty;
                return {
                  ...product,
                  stock,
                  isAvailable: stock > 0,
                };
              })
            : prev.products,
        }));

        if (shouldRestoreStock) {
          for (const product of get().products) {
            if (restoreByProduct[product.id]) {
              void syncProductStockToSupabase(product);
            }
          }
        }
        void updateOrderStatusInSupabase(
          orderId,
          status,
          shouldRestoreStock ? true : undefined
        );
      },

      updatePaymentStatus: (orderId, paymentStatus) => {
        const state = get();
        const targetOrder = state.orders.find((o) => o.id === orderId);
        if (!targetOrder) return;

        let nextOrderStatus: OrderStatus = targetOrder.status;
        if (
          paymentStatus === "sudah_dibayar" &&
          (targetOrder.status === "menunggu_pembayaran" ||
            targetOrder.status === "menunggu_verifikasi" ||
            targetOrder.status === "menunggu")
        ) {
          nextOrderStatus = "disiapkan";
        } else if (paymentStatus === "ditolak") {
          nextOrderStatus = "menunggu_pembayaran";
        }

        set((prev) => ({
          orders: prev.orders.map((ord) =>
            ord.id === orderId
              ? {
                  ...ord,
                  paymentStatus,
                  status: nextOrderStatus,
                }
              : ord
          ),
        }));

        void updatePaymentStatusInSupabase(
          orderId,
          paymentStatus,
          nextOrderStatus
        );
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
        set((state) => {
          const nextName = name.trim() || state.member.name;
          const nextPhone = phone.trim() || state.member.phone;
          const nextCustomers = state.authUser
            ? state.customers.map((c) =>
                c.uid === state.authUser?.uid
                  ? { ...c, name: nextName, phone: nextPhone }
                  : c
              )
            : state.customers;

          return {
            customers: nextCustomers,
            member: {
              ...state.member,
              name: nextName,
              phone: nextPhone,
            },
          };
        }),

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
    }),
    {
      name: "tuku-donat-storage-v2",
      version: 3,
      migrate: (persistedState: unknown) => {
        const state = (persistedState || {}) as Partial<AppState>;
        return {
          ...state,
          products: state.products
            ? sanitizeProducts(state.products)
            : INITIAL_PRODUCTS,
          cart: (state.cart || []).filter(
            (item) =>
              item.product?.id !== "box-isi-6" &&
              item.product?.id !== "box-isi-12" &&
              (item.product?.category as string) !== "box-hemat"
          ),
          customers: state.customers || [],
        };
      },
    }
  )
);
