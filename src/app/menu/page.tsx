"use client";

import { useMemo, useState } from "react";
import { Search, MapPin, ChevronDown } from "lucide-react";
import { CATEGORY_LABELS, OUTLETS } from "@/data/mockData";
import { useAppStore } from "@/store/useAppStore";
import { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetailSheet } from "@/components/ProductDetailSheet";
import { OutletSelectorModal } from "@/components/OutletSelectorModal";
import { BundleSelectorModal } from "@/components/BundleSelectorModal";

const CATEGORY_KEYS = [
  "all",
  "best-seller",
  "donat",
  "box-hemat",
  "minuman",
];

export default function MenuPage() {
  const products = useAppStore((s) => s.products);
  const menuLayout = useAppStore((s) => s.menuLayout);
  const selectedOutletId = useAppStore((s) => s.selectedOutletId);
  const orderType = useAppStore((s) => s.orderType);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [outletModalOpen, setOutletModalOpen] = useState(false);
  const [bundleModalOpen, setBundleModalOpen] = useState(false);

  const currentOutlet =
    OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat =
        activeCategory === "all" || p.category === activeCategory;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, activeCategory, searchQuery]);

  return (
    <div className="min-h-dvh pb-10">
      {/* Sticky Header & Search */}
      <div className="sticky top-0 z-20 border-b border-cream-border bg-cream/95 px-4 pb-3 pt-4 backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setOutletModalOpen(true)}
            className="flex items-center gap-1.5 text-left"
          >
            <MapPin className="h-4 w-4 text-caramel" />
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-stone-500">
                {orderType === "pickup" ? "Pick-up di" : "Delivery dari"}
              </p>
              <p className="flex items-center gap-1 text-xs font-bold text-espresso">
                {currentOutlet.name}
                <ChevronDown className="h-3.5 w-3.5" />
              </p>
            </div>
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari donat lumer, box hemat, atau kopi..."
            className="w-full rounded-2xl border border-cream-border bg-white py-2.5 pl-10 pr-4 text-xs text-espresso outline-none focus:border-caramel"
          />
        </div>

        {/* Category Pills */}
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {CATEGORY_KEYS.map((key) => {
            const active = activeCategory === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveCategory(key)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-espresso text-white shadow-sm"
                    : "border border-cream-border bg-white text-stone-600 hover:border-espresso/40"
                }`}
              >
                {CATEGORY_LABELS[key]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      <div className="p-4">
        <button
          type="button"
          onClick={() => setBundleModalOpen(true)}
          className="mb-4 flex w-full items-center justify-between rounded-3xl bg-gradient-to-r from-espresso to-caramel p-4 text-left text-white shadow-card"
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-200">
              Paket Bundling 10K
            </p>
            <p className="mt-1 text-sm font-extrabold">
              Pilih tepat 3 varian donat
            </p>
            <p className="mt-1 text-xs text-white/80">
              Kombinasi bebas — Rp10.000 per paket
            </p>
          </div>
          <span className="rounded-full bg-white px-3 py-2 text-xs font-extrabold text-espresso">
            Pilih Paket
          </span>
        </button>
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-border bg-white p-8 text-center">
            <p className="text-sm font-bold text-espresso">
              Menu tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Coba kata kunci lain atau pilih kategori Semua.
            </p>
          </div>
        ) : (
          <div
            className={
              menuLayout === "list"
                ? "space-y-3"
                : "grid grid-cols-2 gap-3"
            }
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={setSelectedProduct}
                layout={menuLayout}
              />
            ))}
          </div>
        )}
      </div>

      <ProductDetailSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
      <OutletSelectorModal
        open={outletModalOpen}
        onClose={() => setOutletModalOpen(false)}
      />
      <BundleSelectorModal
        open={bundleModalOpen}
        onClose={() => setBundleModalOpen(false)}
      />
    </div>
  );
}
