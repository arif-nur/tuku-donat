"use client";

import { useMemo, useState } from "react";
import { Check, Minus, Plus, X } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

interface BundleSelectorModalProps {
  open: boolean;
  onClose: () => void;
}

export function BundleSelectorModal({
  open,
  onClose,
}: BundleSelectorModalProps) {
  const products = useAppStore((state) => state.products);
  const addBundleToCart = useAppStore((state) => state.addBundleToCart);
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [packageQty, setPackageQty] = useState(1);
  const [saved, setSaved] = useState(false);

  const flavors = useMemo(
    () =>
      products.filter(
        (product) =>
          product.isAvailable &&
          product.stock > 0 &&
          (product.category === "donat" ||
            product.category === "best-seller")
      ),
    [products]
  );

  const selectedCount = Object.values(selections).reduce(
    (sum, count) => sum + count,
    0
  );

  if (!open) return null;

  const changeFlavor = (id: string, delta: number) => {
    setSaved(false);
    setSelections((current) => {
      const nextCount = Math.max(0, (current[id] ?? 0) + delta);
      const countWithoutItem = Object.fromEntries(
        Object.entries(current).filter(([key]) => key !== id)
      );
      return nextCount > 0
        ? { ...countWithoutItem, [id]: nextCount }
        : countWithoutItem;
    });
  };

  const handleAdd = () => {
    if (selectedCount !== 3) return;
    const exceedsStock = Object.entries(selections).some(
      ([productId, count]) =>
        count * packageQty >
        (flavors.find((product) => product.id === productId)?.stock ?? 0)
    );
    if (exceedsStock) return;
    if (!addBundleToCart(selections, packageQty)) return;
    setSaved(true);
    setTimeout(() => {
      setSelections({});
      setPackageQty(1);
      setSaved(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
      <div className="max-h-[88vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-white p-4 shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-caramel">
              PAKET BUNDLING 10K
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-espresso">
              Pilih 3 varian donat
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {selectedCount}/3 donat dipilih
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-cream p-2 text-espresso"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {flavors.map((product) => {
            const count = selections[product.id] ?? 0;
            return (
              <div
                key={product.id}
                className="flex items-center gap-3 rounded-2xl border border-cream-border p-2.5"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-14 w-14 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-espresso">
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-stone-500">
                    Stok {product.stock}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changeFlavor(product.id, -1)}
                    disabled={count === 0}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-cream text-espresso disabled:opacity-40"
                    aria-label={`Kurangi ${product.name}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-4 text-center text-xs font-bold">
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeFlavor(product.id, 1)}
                    disabled={selectedCount >= 3 || count >= product.stock}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-white disabled:opacity-40"
                    aria-label={`Tambah ${product.name}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-cream p-3">
          <div>
            <p className="text-[11px] text-stone-500">Jumlah paket</p>
            <p className="text-sm font-extrabold text-espresso">
              Rp{(10000 * packageQty).toLocaleString("id-ID")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPackageQty((qty) => Math.max(1, qty - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-border bg-white"
              aria-label="Kurangi paket"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-5 text-center text-sm font-bold">
              {packageQty}
            </span>
            <button
              type="button"
              onClick={() => setPackageQty((qty) => Math.min(10, qty + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-white"
              aria-label="Tambah paket"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={selectedCount !== 3}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-caramel py-3 text-sm font-extrabold text-white disabled:bg-stone-300"
        >
          {saved ? <Check className="h-4 w-4" /> : null}
          {saved
            ? "Ditambahkan"
            : selectedCount === 3
              ? `Tambahkan ${packageQty} Paket`
              : `Lengkapi ${3 - selectedCount} Donat Lagi`}
        </button>
      </div>
    </div>
  );
}
