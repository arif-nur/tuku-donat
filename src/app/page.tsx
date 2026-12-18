"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  QrCode,
  Package,
  ChevronRight,
  Store,
  Bike,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { OUTLETS, PROMO_BANNERS } from "@/data/mockData";
import { useAppStore } from "@/store/useAppStore";
import { formatRupiah, getGreetingByHour, getTierInfo } from "@/lib/utils";
import { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { OutletSelectorModal } from "@/components/OutletSelectorModal";
import { MemberQrModal } from "@/components/MemberQrModal";
import { ProductDetailSheet } from "@/components/ProductDetailSheet";
import { BundleSelectorModal } from "@/components/BundleSelectorModal";

export default function HomePage() {
  const authUser = useAppStore((s) => s.authUser);
  const member = useAppStore((s) => s.member);
  const orderType = useAppStore((s) => s.orderType);
  const setOrderType = useAppStore((s) => s.setOrderType);
  const selectedOutletId = useAppStore((s) => s.selectedOutletId);
  const products = useAppStore((s) => s.products);
  const orders = useAppStore((s) => s.orders);
  const addToCart = useAppStore((s) => s.addToCart);
  const addBundleToCart = useAppStore((s) => s.addBundleToCart);

  const [outletModalOpen, setOutletModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [bundleModalOpen, setBundleModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const currentOutlet =
    OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
  const tierInfo = getTierInfo(member.points);
  const bestSellers = products.filter(
    (p) => p.isFavorite || p.category === "best-seller"
  );
  const lastOrder = authUser
    ? orders.find(
        (o) => o.customerUid === authUser.uid && o.status !== "dibatalkan"
      )
    : undefined;

  return (
    <div className="space-y-5 pb-8">
      {/* Top Header */}
      <header className="flex items-center justify-between px-4 pt-5">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-caramel text-[11px] font-black text-white">
              t.
            </span>
            <span className="text-base font-extrabold tracking-tight text-espresso">
              tuku.donat
            </span>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            {getGreetingByHour()},{" "}
            <span className="font-semibold text-espresso">{member.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/account"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-border bg-white text-espresso shadow-sm"
            aria-label="Paket Bundling"
          >
            <Package className="h-4 w-4 text-caramel" />
          </Link>
          <button
            onClick={() => setQrModalOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-white shadow-sm"
            aria-label="Tampilkan QR Member"
          >
            <QrCode className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Member Card ala Kopi Kenangan */}
      <section className="px-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-espresso via-espresso-light to-[#8E4B32] p-5 text-white shadow-card">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                <Sparkles className="h-3 w-3" />
                Tier {tierInfo.tier}
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold">{member.points}</span>
                <span className="text-xs text-stone-200">Donat Poin</span>
              </div>
            </div>
            <button
              onClick={() => setQrModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur-sm transition hover:bg-white/25"
            >
              <QrCode className="h-4 w-4" />
              Scan QR
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-[11px] text-stone-200">
              <span>
                {tierInfo.nextTier
                  ? `${tierInfo.targetPoints - member.points} poin lagi ke Tier ${tierInfo.nextTier}`
                  : "Level Tertinggi Tercapai!"}
              </span>
              <span>{tierInfo.progressPercent}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-black/25">
              <div
                className="h-full rounded-full bg-amber-300 transition-all duration-500"
                style={{ width: `${tierInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pick-up / Delivery Toggle + Outlet Card */}
      <section className="px-4">
        <div className="rounded-3xl border border-cream-border bg-white p-3.5 shadow-card">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-cream p-1">
            <button
              type="button"
              onClick={() => setOrderType("pickup")}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                orderType === "pickup"
                  ? "bg-espresso text-white shadow-sm"
                  : "text-stone-500 hover:text-espresso"
              }`}
            >
              <Store className="h-4 w-4" />
              Pick-up
            </button>
            <button
              type="button"
              onClick={() => setOrderType("delivery")}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                orderType === "delivery"
                  ? "bg-espresso text-white shadow-sm"
                  : "text-stone-500 hover:text-espresso"
              }`}
            >
              <Bike className="h-4 w-4" />
              Delivery
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOutletModalOpen(true)}
            className="mt-3 flex w-full items-center justify-between rounded-2xl border border-cream-border bg-cream/60 px-3.5 py-2.5 text-left transition hover:border-caramel/50"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-caramel-soft text-caramel">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-stone-500">
                  {orderType === "pickup" ? "Ambil di Outlet" : "Dikirim dari"}
                </p>
                <p className="text-xs font-bold text-espresso">
                  {currentOutlet.name}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-stone-400" />
          </button>
        </div>
      </section>

      {/* Official Bundle Banner */}
      <section className="px-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-espresso">
            Paket Resmi Tuku Donat
          </h2>
          <Link
            href="/menu"
            className="text-xs font-semibold text-caramel hover:underline"
          >
            Pakai Sekarang
          </Link>
        </div>
        <div className="space-y-3">
          {PROMO_BANNERS.map((banner) => (
            <button
              type="button"
              onClick={() => setBundleModalOpen(true)}
              key={banner.id}
              className={`flex w-full items-center justify-between gap-3 rounded-3xl bg-gradient-to-r ${banner.bgClass} p-4 text-left text-white shadow-card transition active:scale-[0.99]`}
            >
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wide">
                  {banner.badge}
                </span>
                <h3 className="mt-2 text-base font-extrabold leading-snug">
                  {banner.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-white/85">
                  {banner.subtitle}
                </p>
                <span className="mt-3 inline-block rounded-xl bg-white px-3 py-1.5 text-[11px] font-extrabold text-espresso shadow-sm">
                  Pilih 3 Donat Sekarang
                </span>
              </div>
              <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-white/25 bg-[#FAF8F5] shadow-md sm:h-32 sm:w-32">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Pesan Lagi (Quick Reorder) */}
      {lastOrder && (
        <section className="px-4">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-espresso">
              <RotateCcw className="h-4 w-4 text-caramel" />
              Pesan Lagi Favoritmu
            </h2>
            <Link
              href="/orders"
              className="text-xs font-semibold text-stone-500"
            >
              Riwayat
            </Link>
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto">
            {lastOrder.items.map((item) => (
              <div
                key={item.cartId}
                className="flex min-w-[235px] items-center justify-between gap-3 rounded-2xl border border-cream-border bg-white p-2.5 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <div>
                    <p className="line-clamp-1 text-xs font-bold text-espresso">
                      {item.product.name}
                    </p>
                    <p className="text-[11px] font-semibold text-caramel">
                      {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      item.itemKind === "bundle" &&
                      item.bundleSelections
                    ) {
                      addBundleToCart(item.bundleSelections, 1);
                      return;
                    }
                    addToCart({
                      product: item.product,
                      quantity: 1,
                      itemKind: "single",
                      selectedVariant: item.selectedVariant,
                      selectedToppings: item.selectedToppings,
                      drinkSugar: item.drinkSugar,
                      drinkIce: item.drinkIce,
                      note: item.note,
                      unitPrice: item.unitPrice,
                      totalPrice: item.unitPrice,
                    });
                  }}
                  className="shrink-0 rounded-xl bg-caramel-soft px-2.5 py-1.5 text-[11px] font-bold text-caramel"
                >
                  + Tambah
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Best Seller Grid */}
      <section className="px-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-espresso">
              Menu Terlaris Hari Ini
            </h2>
            <p className="text-[11px] text-stone-500">
              Donat hangat fresh & kopi pendamping favorit
            </p>
          </div>
          <Link
            href="/menu"
            className="flex items-center gap-0.5 text-xs font-bold text-caramel"
          >
            Semua
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {bestSellers.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={setSelectedProduct}
              compact
            />
          ))}
        </div>
      </section>

      <OutletSelectorModal
        open={outletModalOpen}
        onClose={() => setOutletModalOpen(false)}
      />
      <MemberQrModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />
      <ProductDetailSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
      <BundleSelectorModal
        open={bundleModalOpen}
        onClose={() => setBundleModalOpen(false)}
      />
    </div>
  );
}
