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
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { buildWhatsAppOrderUrl, formatRupiah } from "@/lib/utils";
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
  const allOrders = useAppStore((s) => s.orders);
  const orders = allOrders.filter(
    (order) =>
      !authUser
        ? !order.customerUid
        : !order.customerUid || order.customerUid === authUser.uid
  );
  const reorderFromHistory = useAppStore((s) => s.reorderFromHistory);
  const [tab, setTab] = useState<"active" | "history">("active");

  const activeOrders = orders.filter((o) => o.status !== "selesai");
  const historyOrders = orders.filter((o) => o.status === "selesai");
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
            Sedang Berlangsung ({activeOrders.length})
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
        {visibleOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-border bg-white p-8 text-center">
            <Receipt className="mx-auto mb-2 h-8 w-8 text-stone-300" />
            <p className="text-sm font-bold text-espresso">
              {tab === "active"
                ? "Belum ada pesanan aktif"
                : "Belum ada riwayat pesanan"}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Pesan donat hangat sekarang tanpa perlu antre di kasir.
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
            const currentStepIdx = STEPS.findIndex((s) => s.key === order.status);
            return (
              <div
                key={order.id}
                className="rounded-3xl border border-cream-border bg-white p-4 shadow-card"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="rounded-full bg-caramel-soft px-2.5 py-0.5 font-mono text-[10px] font-bold text-caramel">
                      {order.orderNumber}
                    </span>
                    <h3 className="mt-1.5 text-xs font-bold text-espresso">
                      {order.outlet.name}
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      {order.orderType === "pickup"
                        ? `Pick-up • ${order.pickupTime}`
                        : `Delivery • ${order.address}`}
                    </p>
                  </div>
                  <p className="text-sm font-extrabold text-espresso">
                    {formatRupiah(order.total)}
                  </p>
                </div>

                {/* Live Stepper */}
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

                {/* Items summary */}
                <div className="rounded-2xl bg-cream p-3 text-xs">
                  {order.items.map((item) => (
                    <div
                      key={item.cartId}
                      className="flex justify-between py-0.5 text-stone-700"
                    >
                      <span>
                        {item.quantity}x {item.product.name}
                      </span>
                      <span className="font-semibold">
                        {formatRupiah(item.totalPrice)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={buildWhatsAppOrderUrl(order)}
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
