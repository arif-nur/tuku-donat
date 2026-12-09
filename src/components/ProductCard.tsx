"use client";

import { Plus, Flame } from "lucide-react";
import { MenuLayoutMode, Product } from "@/types";
import { formatRupiah } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  compact?: boolean;
  layout?: MenuLayoutMode;
}

export function ProductCard({
  product,
  onSelect,
  compact,
  layout = "grid",
}: ProductCardProps) {
  if (layout === "list") {
    return (
      <div
        onClick={() => product.isAvailable && onSelect(product)}
        className={`group flex items-center gap-3 overflow-hidden rounded-2xl border border-cream-border bg-white p-3 shadow-card transition ${
          product.isAvailable
            ? "cursor-pointer active:scale-[0.99]"
            : "opacity-60"
        }`}
      >
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-muted">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
          {!product.isAvailable && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-espresso">
                Habis
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="line-clamp-1 text-sm font-bold text-espresso">
                {product.name}
              </h4>
              {product.isFavorite && (
                <Flame className="h-3.5 w-3.5 shrink-0 text-caramel" />
              )}
            </div>
            <p className="mt-0.5 line-clamp-2 text-[11px] text-stone-500">
              {product.description}
            </p>
          </div>

          <div className="mt-2 flex items-center justify-between">
            <p className="text-sm font-extrabold text-espresso">
              {formatRupiah(product.price)}
            </p>
            <button
              type="button"
              disabled={!product.isAvailable}
              onClick={(e) => {
                e.stopPropagation();
                if (product.isAvailable) onSelect(product);
              }}
              className="flex h-8 items-center gap-1 rounded-xl bg-caramel px-3 text-xs font-bold text-white shadow-sm transition hover:bg-caramel-hover disabled:bg-stone-300"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => product.isAvailable && onSelect(product)}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-cream-border bg-white shadow-card transition ${
        product.isAvailable
          ? "cursor-pointer active:scale-[0.99]"
          : "opacity-60"
      }`}
    >
      <div
        className={`relative w-full overflow-hidden bg-cream-muted ${
          compact ? "h-28" : "h-36"
        }`}
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.isFavorite && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-caramel px-2 py-0.5 text-[10px] font-bold text-white shadow">
            <Flame className="h-3 w-3" />
            Terlaris
          </span>
        )}
        {!product.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-espresso">
              Habis
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <h4 className="line-clamp-1 text-sm font-bold text-espresso">
            {product.name}
          </h4>
          {!compact && (
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-stone-500">
              {product.description}
            </p>
          )}
        </div>

        <div className="mt-2.5 flex items-end justify-between">
          <div>
            <p className="text-sm font-extrabold text-espresso">
              {formatRupiah(product.price)}
            </p>
            {product.originalPrice && (
              <p className="text-[10px] text-stone-400 line-through">
                {formatRupiah(product.originalPrice)}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={!product.isAvailable}
            onClick={(e) => {
              e.stopPropagation();
              if (product.isAvailable) onSelect(product);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-caramel text-white shadow-sm transition hover:bg-caramel-hover disabled:bg-stone-300"
            aria-label={`Tambah ${product.name}`}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
