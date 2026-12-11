"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  CheckCircle2,
  ChefHat,
  PackageCheck,
  RotateCcw,
  MessageCircle,
  Receipt,
  XCircle,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import {
  buildWhatsAppOrderUrl,
  formatCartItemOptions,
  formatRupiah,
  getPaymentStatusLabel,
} from "@/lib/utils";
import { OrderStatus } from "@/types";

const STEPS: { key: OrderStatus; label: string; icon: typeof Clock }[] = [
  { key: "menunggu", label: "Diterima", icon: Clock },
  { key: "disiapkan", label: "Disiapkan", icon: ChefHat },
  { key: "siap", label: "Siap", icon: PackageCheck },
  { key: "selesai", label: "Selesai", icon: CheckCircle2 },
];

export default function OrdersPage() {
  const router = useRouter();
  const authUser = useAppStore((s) => s.authUser);
  const products = useAppStore((s) => s.products);
  const allOrders = useAppStore((s) => s.orders);
  const reorderFromHistory = useAppStore((s) => s.reorderFromHistory);
  const [tab, setTab] = useState<"active" | "history">("active");

  // Pelanggan hanya boleh melihat pesanan miliknya sendiri berdasarkan UID Firebase
  const orders = authUser
    ? allOrders.filter((order) => order.customerUid === authUser.uid)
    : [];

  const activeOrders = orders.filter(
    (o) => o.status !== "selesai" && o.status !== "dibatalkan"
  );
  const historyOrders = orders.filter(
    (o) => o.status === "selesai" || o.status === "dibatalkan"
  );
  const visibleOrders = tab === "active" ? activeOrders : historyOrders;

  return (
    <div className="min-h-dvh pb-10">
      <header className="sticky top-0 z-20 border-b border-cream-border bg-white px-4 pb-3 pt-4">
        <h1 className="text-base font-extrabold text-espresso">Pesanan Saya</h1>
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-cream p-1">
          <button
            type="button"
            onClick={() => setTab("active")}
            className={`rounded-xl py-2 text-xs font-bold ${
              tab === "active"
                ? "bg-espresso text-white"
                : "text-stone-500"
            }`}
          >
            Berlangsung ({activeOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("history")}
            className={`rounded-xl py-2 text-xs font-bold ${
              tab === "history"
                ? "bg-espresso text-white"
                : "text-stone-500"
            }`}
          >
            Riwayat ({historyOrders.length})
          </button>
        </div>
      </header>

      <div className="space-y-3 p-4">
        {!authUser ? (
          <div className="rounded-3xl border border-dashed border-cream-border bg-white p-8 text-center">
            <Receipt className="mx-auto mb-2 h-8 w-8 text-stone-300" />
            <p className="text-sm font-bold text-espresso">
              Masuk untuk melihat pesananmu
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Riwayat dan status pre-order terhubung dengan akun Firebase kamu.
            </p>
            <Link
              href="/login?redirect=/orders"
              className="mt-4 inline-block rounded-2xl bg-caramel px-5 py-2.5 text-xs font-bold text-white"
            >
              Masuk Sekarang
            </Link>
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-border bg-white p-8 text-center">
            <Receipt className="mx-auto mb-2 h-8 w-8 text-stone-300" />
            <p className="text-sm font-bold text-espresso">
              {tab === "active"
                ? "Belum ada pesanan aktif"
                : "Belum ada riwayat pesanan"}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Pesan donat hangat sekarang atau pilih Paket Bundling 10K.
            </p>
            <Link
              href="/menu"
              className="mt-4 inline-block rounded-2xl bg-caramel px-5 py-2.5 text-xs font-bold text-white"
            >
              Pesan Sekarang
            </Link>
          </div>
        ) : (
          visibleOrders.map((order) => {
            const isCancelled = order.status === "dibatalkan";
            const rawStepIdx = STEPS.findIndex((s) => s.key === order.status);
            const currentStepIdx = rawStepIdx >= 0 ? rawStepIdx : 0;

            return (
              <div
                key={order.id}
                className="rounded-3xl border border-cream-border bg-white p-4 shadow-card"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-caramel-soft px-2.5 py-0.5 font-mono text-[10px] font-bold text-caramel">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          order.paymentStatus === "sudah_dibayar"
                            ? "bg-emerald-100 text-emerald-700"
                            : order.paymentStatus === "ditolak"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {getPaymentStatusLabel(order.paymentStatus)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-xs font-bold text-espresso">
                      {order.outlet.name}
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      {order.orderType === "pickup"
                        ? `Pick-up • ${order.pickupDate || ""} ${order.pickupTime}`
                        : `Delivery • ${order.pickupDate || ""} • ${order.address}`}
                    </p>
                  </div>
                  <p className="text-sm font-extrabold text-espresso">
                    {formatRupiah(order.total)}
                  </p>
                </div>

                {isCancelled ? (
                  <div className="my-3 flex items-center gap-2 rounded-2xl bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">
                    <XCircle className="h-4 w-4 shrink-0" />
                    Pesanan dibatalkan (stok dikembalikan).
                  </div>
                ) : (
                  <div className="my-4 grid grid-cols-4 gap-1">
                    {STEPS.map((step, idx) => {
                      const Icon = step.icon;
                      const done = idx <= currentStepIdx;
                      return (
                        <div key={step.key} className="text-center">
                          <div
                            className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${
                              done
                                ? "bg-caramel text-white"
                                : "bg-cream-muted text-stone-400"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <p
                            className={`mt-1 text-[10px] font-semibold ${
                              done ? "text-espresso" : "text-stone-400"
                            }`}
                          >
                            {step.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-1.5 rounded-2xl bg-cream p-3 text-xs">
                  {order.items.map((item) => {
                    const opts = formatCartItemOptions(item, products);
                    return (
                      <div key={item.cartId} className="text-stone-700">
                        <div className="flex justify-between">
                          <span className="font-semibold">
                            {item.quantity}x {item.product.name}
                          </span>
                          <span className="font-bold">
                            {formatRupiah(item.totalPrice)}
                          </span>
                        </div>
                        {opts && (
                          <p className="text-[10px] text-stone-500">{opts}</p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={buildWhatsAppOrderUrl(order, products)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-xs font-bold text-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Kirim WA
                  </a>

                  {order.status === "selesai" && (
                    <button
                      type="button"
                      onClick={() => {
                        reorderFromHistory(order.id);
                        router.push("/checkout");
                      }}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-caramel py-2 text-xs font-bold text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Pesan Lagi
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
