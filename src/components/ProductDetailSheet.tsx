"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, X, Check } from "lucide-react";
import { Product, ToppingOption, VariantOption } from "@/types";
import { formatRupiah } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";

interface ProductDetailSheetProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailSheet({
  product,
  onClose,
}: ProductDetailSheetProps) {
  const addToCart = useAppStore((s) => s.addToCart);
  const storeFlavors = useAppStore((s) => s.donutFlavors);

  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<
    VariantOption | undefined
  >(undefined);
  const [selectedToppings, setSelectedToppings] = useState<ToppingOption[]>([]);
  const [selectedFlavors, setSelectedFlavors] = useState<
    Record<string, number>
  >({});
  const [drinkSugar, setDrinkSugar] = useState<
    "Normal" | "Less Sugar" | "No Sugar"
  >("Normal");
  const [drinkIce, setDrinkIce] = useState<"Normal" | "Less Ice" | "No Ice">(
    "Normal"
  );
  const [note, setNote] = useState("");

  const boxOptions =
    product?.boxFlavorOptions && product.boxFlavorOptions.length > 0
      ? product.boxFlavorOptions
      : storeFlavors;

  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setSelectedToppings([]);
    setNote("");
    setDrinkSugar("Normal");
    setDrinkIce("Normal");
    setSelectedVariant(product.variants?.[0]);

    if (product.isBox && boxOptions.length > 0 && product.maxBoxChoices) {
      const firstFlavor = boxOptions[0];
      setSelectedFlavors({ [firstFlavor]: product.maxBoxChoices });
    } else {
      setSelectedFlavors({});
    }
  }, [product, boxOptions]);

  if (!product) return null;

  const totalSelectedFlavors = Object.values(selectedFlavors).reduce(
    (sum, n) => sum + n,
    0
  );
  const maxBoxChoices = product.maxBoxChoices || 0;
  const isBoxValid = !product.isBox || totalSelectedFlavors === maxBoxChoices;

  const toggleTopping = (topping: ToppingOption) => {
    setSelectedToppings((prev) =>
      prev.some((t) => t.id === topping.id)
        ? prev.filter((t) => t.id !== topping.id)
        : [...prev, topping]
    );
  };

  const adjustBoxFlavor = (flavor: string, delta: number) => {
    setSelectedFlavors((prev) => {
      const current = prev[flavor] || 0;
      const next = current + delta;
      if (next < 0) return prev;
      if (delta > 0 && totalSelectedFlavors >= maxBoxChoices) return prev;
      const copy = { ...prev, [flavor]: next };
      if (next === 0) delete copy[flavor];
      return copy;
    });
  };

  const variantDelta = selectedVariant?.priceDelta || 0;
  const toppingsSum = selectedToppings.reduce((sum, t) => sum + t.price, 0);
  const unitPrice = product.price + variantDelta + toppingsSum;
  const totalPrice = unitPrice * quantity;

  const handleAdd = () => {
    if (!isBoxValid || !product.isAvailable) return;
    addToCart({
      product,
      quantity,
      selectedVariant,
      selectedFlavors: product.isBox ? selectedFlavors : undefined,
      selectedToppings,
      drinkSugar: product.isDrink ? drinkSugar : undefined,
      drinkIce: product.isDrink ? drinkIce : undefined,
      note: note.trim() || undefined,
      unitPrice,
      totalPrice,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[1px]">
      <div className="animate-slide-up flex max-h-[90dvh] w-full max-w-[430px] flex-col rounded-t-3xl bg-cream shadow-2xl">
        {/* Header Image */}
        <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-t-3xl bg-cream-muted">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-espresso shadow"
            aria-label="Tutup detail produk"
          >
            <X className="h-4 w-4" />
          </button>
          {product.isFavorite && (
            <span className="absolute left-4 top-4 rounded-full bg-caramel px-3 py-1 text-[11px] font-bold text-white shadow">
              Favorit Pelanggan
            </span>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-bold text-espresso">
                {product.name}
              </h3>
              <div className="shrink-0 text-right">
                <p className="text-base font-extrabold text-caramel">
                  {formatRupiah(product.price)}
                </p>
                {product.originalPrice && (
                  <p className="text-xs text-stone-400 line-through">
                    {formatRupiah(product.originalPrice)}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              {product.description}
            </p>
          </div>

          {/* Pilihan Porsi / Varian */}
          {product.variants && product.variants.length > 0 && (
            <div className="rounded-2xl border border-cream-border bg-white p-4">
              <h4 className="mb-2.5 text-sm font-bold text-espresso">
                Pilihan Porsi / Varian
              </h4>
              <div className="space-y-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                        active
                          ? "border-caramel bg-caramel-soft text-espresso"
                          : "border-cream-border text-stone-600"
                      }`}
                    >
                      <span>{variant.name}</span>
                      <span className="text-caramel">
                        {variant.priceDelta === 0
                          ? "Standar"
                          : `+${formatRupiah(variant.priceDelta)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Box Flavor Builder */}
          {product.isBox && boxOptions.length > 0 && (
            <div className="rounded-2xl border border-cream-border bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-espresso">
                    Pilih Varian Donat Box
                  </h4>
                  <p className="text-[11px] text-stone-500">
                    Pilih tepat {maxBoxChoices} donat sesuai selera
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                    isBoxValid
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {totalSelectedFlavors}/{maxBoxChoices}
                </span>
              </div>
              <div className="space-y-2.5">
                {boxOptions.map((flavor) => {
                  const count = selectedFlavors[flavor] || 0;
                  return (
                    <div
                      key={flavor}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-espresso">
                        {flavor}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => adjustBoxFlavor(flavor, -1)}
                          disabled={count === 0}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-cream-border text-espresso disabled:opacity-30"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-4 text-center font-bold">
                          {count}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustBoxFlavor(flavor, 1)}
                          disabled={totalSelectedFlavors >= maxBoxChoices}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso text-white disabled:opacity-30"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Drink Options */}
          {product.isDrink && (
            <div className="space-y-3 rounded-2xl border border-cream-border bg-white p-4">
              <div>
                <h4 className="mb-2 text-xs font-bold text-espresso">
                  Tingkat Manis (Sugar Level)
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {(["Normal", "Less Sugar", "No Sugar"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDrinkSugar(opt)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        drinkSugar === opt
                          ? "border-caramel bg-caramel-soft text-caramel"
                          : "border-cream-border text-stone-600"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="mb-2 text-xs font-bold text-espresso">
                  Takaran Es (Ice Level)
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {(["Normal", "Less Ice", "No Ice"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDrinkIce(opt)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        drinkIce === opt
                          ? "border-caramel bg-caramel-soft text-caramel"
                          : "border-cream-border text-stone-600"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Toppings */}
          {product.toppings.length > 0 && (
            <div className="rounded-2xl border border-cream-border bg-white p-4">
              <h4 className="mb-2.5 text-sm font-bold text-espresso">
                Tambah Topping (Opsional)
              </h4>
              <div className="space-y-2">
                {product.toppings.map((topping) => {
                  const checked = selectedToppings.some(
                    (t) => t.id === topping.id
                  );
                  return (
                    <button
                      key={topping.id}
                      type="button"
                      onClick={() => toggleTopping(topping)}
                      className="flex w-full items-center justify-between rounded-xl border border-cream-border px-3 py-2.5 text-left text-xs transition hover:bg-cream"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                            checked
                              ? "border-caramel bg-caramel text-white"
                              : "border-stone-300 bg-white"
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span className="font-medium text-espresso">
                          {topping.name}
                        </span>
                      </div>
                      <span className="font-semibold text-stone-500">
                        +{formatRupiah(topping.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="rounded-2xl border border-cream-border bg-white p-4">
            <h4 className="mb-2 text-xs font-bold text-espresso">
              Catatan Khusus
            </h4>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Dipisah saus coklatnya / minta sendok"
              className="w-full rounded-xl border border-cream-border bg-cream px-3 py-2.5 text-xs text-espresso outline-none focus:border-caramel"
            />
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center gap-3 border-t border-cream-border bg-white p-4">
          <div className="flex items-center gap-3 rounded-xl border border-cream-border bg-cream px-2.5 py-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="text-espresso"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-5 text-center text-sm font-bold text-espresso">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="text-espresso"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!isBoxValid || !product.isAvailable}
            onClick={handleAdd}
            className="flex-1 rounded-xl bg-caramel px-4 py-3 text-sm font-bold text-white shadow transition hover:bg-caramel-hover disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            {!product.isAvailable
              ? "Stok Habis"
              : !isBoxValid
              ? `Pilih ${maxBoxChoices - totalSelectedFlavors} rasa lagi`
              : `Tambah • ${formatRupiah(totalPrice)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
