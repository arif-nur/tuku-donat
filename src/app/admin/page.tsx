"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  Package,
  ClipboardList,
  Database,
  Minus,
  Plus,
  CheckCircle2,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  Sparkles,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import { formatCartItemOptions, formatRupiah } from "@/lib/utils";
import { DONUT_PORTION_VARIANTS, DONUT_TOPPINGS } from "@/data/mockData";
import { OrderStatus, Product, ProductCategory } from "@/types";

const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "123456";

const STATUS_FLOW: { key: OrderStatus; label: string }[] = [
  { key: "menunggu", label: "Menunggu" },
  { key: "disiapkan", label: "Disiapkan" },
  { key: "siap", label: "Siap Ambil" },
  { key: "selesai", label: "Selesai" },
];

export default function AdminPage() {
  const orders = useAppStore((s) => s.orders);
  const products = useAppStore((s) => s.products);
  const donutFlavors = useAppStore((s) => s.donutFlavors);
  const menuLayout = useAppStore((s) => s.menuLayout);

  const setMenuLayout = useAppStore((s) => s.setMenuLayout);
  const updateOrderStatus = useAppStore((s) => s.updateOrderStatus);
  const toggleProductAvailability = useAppStore(
    (s) => s.toggleProductAvailability
  );
  const updateProductStock = useAppStore((s) => s.updateProductStock);
  const updateProduct = useAppStore((s) => s.updateProduct);
  const addProduct = useAppStore((s) => s.addProduct);
  const deleteProduct = useAppStore((s) => s.deleteProduct);
  const addDonutFlavor = useAppStore((s) => s.addDonutFlavor);
  const removeDonutFlavor = useAppStore((s) => s.removeDonutFlavor);

  const [pinInput, setPinInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [tab, setTab] = useState<"orders" | "menu" | "flavors">("orders");

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newFlavorInput, setNewFlavorInput] = useState("");

  // Form states for add/edit product
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("4000");
  const [formCategory, setFormCategory] = useState<ProductCategory>("donat");
  const [formDescription, setFormDescription] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formFavorite, setFormFavorite] = useState(false);

  const supabaseActive = isSupabaseConfigured();

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const openEditModal = (product: Product) => {
    setIsAddingNew(false);
    setEditingProduct(product);
    setFormName(product.name);
    setFormPrice(String(product.price));
    setFormCategory(product.category);
    setFormDescription(product.description);
    setFormImage(product.image);
    setFormFavorite(Boolean(product.isFavorite));
  };

  const openAddModal = () => {
    setIsAddingNew(true);
    setEditingProduct(null);
    setFormName("tuku.donat ");
    setFormPrice("4000");
    setFormCategory("donat");
    setFormDescription("Donat kentang empuk dengan glaze pilihan.");
    setFormImage(
      "https://res.cloudinary.com/rmzgqafd/image/upload/v1794229274/kantin-sekolah/menu/uemy2iudlcoc2x95ofdk.jpg"
    );
    setFormFavorite(false);
  };

  const closeProductModal = () => {
    setEditingProduct(null);
    setIsAddingNew(false);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(formPrice) || 4000);

    if (isAddingNew) {
      addProduct({
        id: `prod-${Date.now()}`,
        name: formName.trim() || "tuku.donat baru",
        description: formDescription.trim(),
        price: numericPrice,
        category: formCategory,
        image: formImage.trim(),
        isFavorite: formFavorite,
        isAvailable: true,
        stock: 30,
        variants: DONUT_PORTION_VARIANTS,
        toppings: DONUT_TOPPINGS,
      });
    } else if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: formName.trim() || editingProduct.name,
        description: formDescription.trim(),
        price: numericPrice,
        category: formCategory,
        image: formImage.trim() || editingProduct.image,
        isFavorite: formFavorite,
      });
    }
    closeProductModal();
  };

  if (!unlocked) {
    return (
      <div className="flex min-h-dvh flex-col justify-center p-6">
        <Link
          href="/account"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-espresso"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Aplikasi
        </Link>

        <div className="rounded-3xl border border-cream-border bg-white p-6 text-center shadow-card">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-espresso text-white">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-base font-extrabold text-espresso">
            Mode Kasir & Admin Outlet
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Masukkan PIN Admin untuk atur tahap pesanan, varian donat, dan
            tampilan menu (default: 123456)
          </p>

          <form onSubmit={handleUnlock} className="mt-5 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN Admin (6 digit)"
              className="w-full rounded-xl border border-cream-border bg-cream px-4 py-3 text-center font-mono text-sm tracking-widest text-espresso outline-none focus:border-caramel"
            />
            {pinError && (
              <p className="text-xs font-semibold text-red-600">
                PIN salah, coba cek .env atau gunakan 123456.
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-caramel py-3 text-xs font-bold text-white shadow"
            >
              Buka Dashboard Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-10">
      <header className="sticky top-0 z-20 border-b border-cream-border bg-white px-4 pb-3 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Link
              href="/account"
              className="rounded-full bg-cream p-2 text-espresso"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-sm font-extrabold text-espresso">
                Admin tuku.donat
              </h1>
              <p className="flex items-center gap-1 text-[10px] font-semibold text-stone-500">
                <Database className="h-3 w-3 text-caramel" />
                {supabaseActive
                  ? "Sinkronisasi Supabase Aktif"
                  : "Mode Lokal Browser (localStorage)"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setUnlocked(false)}
            className="rounded-xl bg-cream px-3 py-1.5 text-[11px] font-bold text-espresso"
          >
            Kunci
          </button>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-cream p-1">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold ${
              tab === "orders"
                ? "bg-espresso text-white"
                : "text-stone-500"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Pesanan ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("menu")}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold ${
              tab === "menu" ? "bg-espresso text-white" : "text-stone-500"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Menu
          </button>
          <button
            type="button"
            onClick={() => setTab("flavors")}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold ${
              tab === "flavors"
                ? "bg-espresso text-white"
                : "text-stone-500"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Varian Rasa
          </button>
        </div>
      </header>

      <div className="space-y-3 p-4">
        {/* TAB 1: PESANAN (Hanya Admin yang bisa ubah tahap pesanan) */}
        {tab === "orders" &&
          (orders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-cream-border bg-white p-8 text-center text-xs text-stone-500">
              Belum ada pesanan masuk. Pelanggan yang memesan akan muncul di
              sini.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-cream-border bg-white p-4 shadow-card"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="rounded bg-caramel-soft px-2 py-0.5 font-mono text-[10px] font-bold text-caramel">
                      {order.orderNumber}
                    </span>
                    <p className="mt-1 text-xs font-bold text-espresso">
                      {order.customerName} • {order.customerPhone}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {order.orderType.toUpperCase()} • {order.pickupTime}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-espresso">
                    {formatRupiah(order.total)}
                  </span>
                </div>

                <div className="my-3 rounded-2xl bg-cream p-2.5 text-xs">
                  {order.items.map((item) => {
                    const opts = formatCartItemOptions(item);
                    return (
                      <div key={item.cartId} className="py-1">
                        <p className="font-semibold text-espresso">
                          {item.quantity}x {item.product.name}
                        </p>
                        {opts && (
                          <p className="text-[10px] text-stone-500">{opts}</p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-stone-400">
                  Atur Tahap Pesanan
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {STATUS_FLOW.map((s) => {
                    const active = order.status === s.key;
                    return (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => updateOrderStatus(order.id, s.key)}
                        className={`rounded-xl py-2 text-[10px] font-bold transition ${
                          active
                            ? "bg-caramel text-white shadow-sm"
                            : "border border-cream-border bg-cream text-stone-600"
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          ))}

        {/* TAB 2: KELOLA MENU & TAMPILAN PELANGGAN */}
        {tab === "menu" && (
          <>
            {/* Pengaturan Tampilan Menu Pelanggan */}
            <div className="rounded-2xl border border-cream-border bg-white p-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-espresso">
                    Tampilan Menu Pelanggan
                  </p>
                  <p className="text-[11px] text-stone-500">
                    Pilih model Grid (2 kolom) atau List memanjang
                  </p>
                </div>
                <div className="flex gap-1 rounded-xl bg-cream p-1">
                  <button
                    type="button"
                    onClick={() => setMenuLayout("grid")}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                      menuLayout === "grid"
                        ? "bg-espresso text-white"
                        : "text-stone-500"
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setMenuLayout("list")}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                      menuLayout === "list"
                        ? "bg-espresso text-white"
                        : "text-stone-500"
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    List
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-caramel py-3 text-xs font-bold text-white shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Tambah Menu Donat Baru
            </button>

            {products.map((product) => (
              <div
                key={product.id}
                className="space-y-2.5 rounded-2xl border border-cream-border bg-white p-3 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-espresso">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {formatRupiah(product.price)} • Stok: {product.stock}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="rounded-xl bg-cream p-2 text-espresso"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(product.id)}
                      className="rounded-xl bg-red-50 p-2 text-red-600"
                      aria-label={`Hapus ${product.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-cream-border pt-2">
                  <div className="flex items-center gap-1 rounded-xl border border-cream-border bg-cream px-1.5 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateProductStock(product.id, product.stock - 1)
                      }
                      className="p-0.5 text-espresso"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold">
                      {product.stock}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProductStock(product.id, product.stock + 1)
                      }
                      className="p-0.5 text-espresso"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleProductAvailability(product.id)}
                    className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold ${
                      product.isAvailable
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {product.isAvailable ? "Tersedia" : "Habis"}
                  </button>
                </div>
              </div>
            ))}
          </>
        )}

        {/* TAB 3: KELOLA VARIAN RASA DONAT */}
        {tab === "flavors" && (
          <div className="space-y-3 rounded-3xl border border-cream-border bg-white p-4 shadow-card">
            <div>
              <h2 className="text-sm font-bold text-espresso">
                Daftar Varian Rasa Donat (Box & Katalog)
              </h2>
              <p className="text-[11px] text-stone-500">
                Varian ini otomatis tampil saat pelanggan memilih isi Box Donat.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newFlavorInput}
                onChange={(e) => setNewFlavorInput(e.target.value)}
                placeholder="Tambah rasa baru (misal: Matcha)"
                className="flex-1 rounded-xl border border-cream-border bg-cream px-3 py-2 text-xs text-espresso outline-none focus:border-caramel"
              />
              <button
                type="button"
                onClick={() => {
                  addDonutFlavor(newFlavorInput);
                  setNewFlavorInput("");
                }}
                className="rounded-xl bg-caramel px-4 py-2 text-xs font-bold text-white"
              >
                Tambah
              </button>
            </div>

            <div className="divide-y divide-cream-border">
              {donutFlavors.map((flavor) => (
                <div
                  key={flavor}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <span className="font-semibold text-espresso">{flavor}</span>
                  <button
                    type="button"
                    onClick={() => removeDonutFlavor(flavor)}
                    className="rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal Tambah / Edit Menu */}
      {(editingProduct || isAddingNew) && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55">
          <div className="animate-slide-up w-full max-w-[430px] rounded-t-3xl bg-cream p-5 pb-8 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-espresso">
                {isAddingNew ? "Tambah Menu Baru" : "Edit Menu & Tampilan"}
              </h3>
              <button
                onClick={closeProductModal}
                className="rounded-full bg-white p-1.5 text-espresso"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-2.5 text-xs">
              <div>
                <label className="mb-1 block font-bold text-espresso">
                  Nama Menu
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full rounded-xl border border-cream-border bg-white px-3 py-2.5 outline-none focus:border-caramel"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-bold text-espresso">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full rounded-xl border border-cream-border bg-white px-3 py-2.5 outline-none focus:border-caramel"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-espresso">
                    Kategori
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(e.target.value as ProductCategory)
                    }
                    className="w-full rounded-xl border border-cream-border bg-white px-3 py-2.5 outline-none focus:border-caramel"
                  >
                    <option value="best-seller">Best Seller</option>
                    <option value="donat">Menu Donat</option>
                    <option value="box-hemat">Box Hemat</option>
                    <option value="minuman">Minuman</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-espresso">
                  URL Gambar Menu
                </label>
                <input
                  type="url"
                  required
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  className="w-full rounded-xl border border-cream-border bg-white px-3 py-2.5 outline-none focus:border-caramel"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-espresso">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full rounded-xl border border-cream-border bg-white p-2.5 outline-none focus:border-caramel"
                />
              </div>

              <label className="flex items-center gap-2 font-semibold text-espresso">
                <input
                  type="checkbox"
                  checked={formFavorite}
                  onChange={(e) => setFormFavorite(e.target.checked)}
                  className="accent-caramel"
                />
                Tampilkan badge &ldquo;Terlaris / Favorit&rdquo; di menu pelanggan
              </label>

              <button
                type="submit"
                className="mt-2 w-full rounded-2xl bg-caramel py-3 text-xs font-extrabold text-white shadow"
              >
                Simpan Perubahan
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
