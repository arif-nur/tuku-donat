"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Check, Minus, Plus, X } from "lucide-react";
import { BUNDLE_DONUT_COUNT, BUNDLE_PRICE } from "@/data/mockData";
import { formatRupiah } from "@/lib/utils";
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const flavors = useMemo(
    () =>
      products.filter(
        (product) =>
          product.isAvailable &&
          product.stock > 0 &&
          (product.category === "donat" || product.category === "best-seller")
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
    setErrorMsg(null);
    const product = flavors.find((p) => p.id === id);
    if (!product) return;

    setSelections((current) => {
      const nextCount = Math.max(0, (current[id] ?? 0) + delta);
      if (nextCount * packageQty > product.stock) {
        setErrorMsg(`Stok ${product.name} tersisa ${product.stock} pcs.`);
        return current;
      }
      const rest = Object.fromEntries(
        Object.entries(current).filter(([key]) => key !== id)
      );
      return nextCount > 0 ? { ...rest, [id]: nextCount } : rest;
    });
  };

  const handlePackageQtyChange = (delta: number) => {
    setErrorMsg(null);
    const nextQty = Math.max(1, Math.min(10, packageQty + delta));
    for (const [productId, count] of Object.entries(selections)) {
      const prod = flavors.find((p) => p.id === productId);
      if (!prod || count * nextQty > prod.stock) {
        setErrorMsg(
          `Stok ${prod?.name || "varian"} tidak mencukupi untuk ${nextQty} paket (tersisa ${
            prod?.stock ?? 0
          }).`
        );
        return;
      }
    }
    setPackageQty(nextQty);
  };

  const handleAdd = () => {
    if (selectedCount !== BUNDLE_DONUT_COUNT) return;
    for (const [productId, count] of Object.entries(selections)) {
      const prod = flavors.find((p) => p.id === productId);
      if (!prod || count * packageQty > prod.stock) {
        setErrorMsg(
          `Stok ${prod?.name || "varian"} tidak cukup. Tersisa ${
            prod?.stock ?? 0
          } pcs.`
        );
        return;
      }
    }

    const added = addBundleToCart(selections, packageQty);
    if (!added) {
      setErrorMsg("Stok varian tidak mencukupi untuk jumlah paket ini.");
      return;
    }

    setSaved(true);
    setTimeout(() => {
      setSelections({});
      setPackageQty(1);
      setSaved(false);
      setErrorMsg(null);
      onClose();
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4">
      <div className="animate-slide-up max-h-[88vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-white p-4 shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-caramel">
              PAKET BUNDLING 10K
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-espresso">
              Pilih {BUNDLE_DONUT_COUNT} varian donat
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {selectedCount}/{BUNDLE_DONUT_COUNT} donat dipilih • Bebas campur
              atau sama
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

        {errorMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-4 space-y-2">
          {flavors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-cream-border p-6 text-center text-xs text-stone-500">
              Semua varian donat sedang habis stoknya.
            </div>
          ) : (
            flavors.map((product) => {
              const count = selections[product.id] ?? 0;
              const maxPerPkg = Math.floor(product.stock / packageQty);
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
                      Stok tersedia: {product.stock}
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
                      disabled={
                        selectedCount >= BUNDLE_DONUT_COUNT ||
                        count >= maxPerPkg
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-white disabled:opacity-40"
                      aria-label={`Tambah ${product.name}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-cream p-3">
          <div>
            <p className="text-[11px] text-stone-500">
              Jumlah paket ({packageQty * BUNDLE_DONUT_COUNT} donat)
            </p>
            <p className="text-sm font-extrabold text-espresso">
              {formatRupiah(BUNDLE_PRICE * packageQty)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePackageQtyChange(-1)}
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
              onClick={() => handlePackageQtyChange(1)}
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
          disabled={selectedCount !== BUNDLE_DONUT_COUNT}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-caramel py-3 text-sm font-extrabold text-white disabled:bg-stone-300"
        >
          {saved ? <Check className="h-4 w-4" /> : null}
          {saved
            ? "Ditambahkan ke Keranjang"
            : selectedCount === BUNDLE_DONUT_COUNT
            ? `Tambahkan ${packageQty} Paket • ${formatRupiah(
                BUNDLE_PRICE * packageQty
              )}`
            : `Pilih ${BUNDLE_DONUT_COUNT - selectedCount} Donat Lagi`}
        </button>
      </div>
    </div>
  );
}
