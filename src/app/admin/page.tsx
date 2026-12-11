"use client";

import { useMemo, useState } from "react";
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
  X,
  BarChart3,
  Users,
  Download,
  MessageCircle,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  buildWhatsAppOrderUrl,
  formatCartItemOptions,
  formatRupiah,
  getPaymentStatusLabel,
} from "@/lib/utils";
import {
  BUNDLE_DONUT_COUNT,
  BUNDLE_PRICE,
  DONUT_PORTION_VARIANTS,
  DONUT_TOPPINGS,
} from "@/data/mockData";
import { Order, OrderStatus, Product, ProductCategory } from "@/types";

const STATUS_FLOW: { key: OrderStatus; label: string }[] = [
  { key: "menunggu_pembayaran", label: "Belum Bayar" },
  { key: "menunggu_verifikasi", label: "Verifikasi" },
  { key: "menunggu", label: "Diterima" },
  { key: "disiapkan", label: "Disiapkan" },
  { key: "siap", label: "Siap Ambil" },
  { key: "selesai", label: "Selesai" },
  { key: "dibatalkan", label: "Batalkan" },
];

type AdminTab = "summary" | "orders" | "products" | "customers";
type CustomerSort =
  | "newest"
  | "most_orders"
  | "highest_spend"
  | "last_order"
  | "repeat_first";

export default function AdminPage() {
  const orders = useAppStore((s) => s.orders);
  const products = useAppStore((s) => s.products);
  const customers = useAppStore((s) => s.customers);
  const menuLayout = useAppStore((s) => s.menuLayout);

  const setMenuLayout = useAppStore((s) => s.setMenuLayout);
  const updateOrderStatus = useAppStore((s) => s.updateOrderStatus);
  const updatePaymentStatus = useAppStore((s) => s.updatePaymentStatus);
  const toggleProductAvailability = useAppStore(
    (s) => s.toggleProductAvailability
  );
  const updateProductStock = useAppStore((s) => s.updateProductStock);
  const updateProduct = useAppStore((s) => s.updateProduct);
  const addProduct = useAppStore((s) => s.addProduct);
  const deleteProduct = useAppStore((s) => s.deleteProduct);

  const [pinInput, setPinInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);
  const [tab, setTab] = useState<AdminTab>("summary");

  // Order filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [scheduleFilter, setScheduleFilter] = useState<string>("");

  // Sales report date filter
  const [reportStartDate, setReportStartDate] = useState<string>("");
  const [reportEndDate, setReportEndDate] = useState<string>("");

  // Customer search & sort
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerFilter, setCustomerFilter] = useState<
    "all" | "new" | "repeat" | "zero"
  >("all");
  const [customerSort, setCustomerSort] = useState<CustomerSort>("newest");

  // Product modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("4000");
  const [formCategory, setFormCategory] = useState<ProductCategory>("donat");
  const [formDescription, setFormDescription] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formFavorite, setFormFavorite] = useState(false);

  const supabaseActive = isSupabaseConfigured();

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setCheckingPin(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });
      if (res.ok) {
        setUnlocked(true);
      } else {
        setPinError("PIN Admin salah.");
      }
    } catch {
      setPinError("Gagal memverifikasi PIN.");
    } finally {
      setCheckingPin(false);
    }
  };

  // Ringkasan & Laporan Penjualan (dihitung hanya dari transaksi valid)
  const analytics = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const monthStr = now.toISOString().slice(0, 7);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const validPaidOrders = orders.filter(
      (o) => o.status !== "dibatalkan" && o.paymentStatus === "sudah_dibayar"
    );

    const filteredReportOrders = validPaidOrders.filter((o) => {
      const d = o.createdAt.slice(0, 10);
      if (reportStartDate && d < reportStartDate) return false;
      if (reportEndDate && d > reportEndDate) return false;
      return true;
    });

    const todayOrders = orders.filter(
      (o) => o.createdAt.slice(0, 10) === todayStr
    ).length;
    const monthOrders = orders.filter(
      (o) => o.createdAt.slice(0, 7) === monthStr
    ).length;
    const pendingPayment = orders.filter(
      (o) =>
        o.status !== "dibatalkan" &&
        (o.paymentStatus === "belum_dibayar" ||
          o.paymentStatus === "menunggu_verifikasi")
    ).length;
    const processingCount = orders.filter(
      (o) =>
        o.status === "menunggu" ||
        o.status === "disiapkan" ||
        o.status === "siap"
    ).length;
    const completedCount = orders.filter((o) => o.status === "selesai").length;
    const cancelledCount = orders.filter(
      (o) => o.status === "dibatalkan"
    ).length;

    const totalRevenue = validPaidOrders.reduce((s, o) => s + o.total, 0);
    const dailyRevenue = validPaidOrders
      .filter((o) => o.createdAt.slice(0, 10) === todayStr)
      .reduce((s, o) => s + o.total, 0);
    const weeklyRevenue = validPaidOrders
      .filter((o) => o.createdAt.slice(0, 10) >= weekAgo)
      .reduce((s, o) => s + o.total, 0);
    const monthlyRevenue = validPaidOrders
      .filter((o) => o.createdAt.slice(0, 7) === monthStr)
      .reduce((s, o) => s + o.total, 0);

    // Bundling & Product Breakdown
    let bundlePackagesSold = 0;
    let bundleRevenue = 0;
    const bundleFlavorCounts: Record<string, number> = {};
    const productSoldCounts: Record<string, number> = {};
    const paymentCounts: Record<string, number> = {
      qris: 0,
      transfer: 0,
      cash: 0,
    };

    for (const order of filteredReportOrders) {
      paymentCounts[order.paymentMethod] =
        (paymentCounts[order.paymentMethod] || 0) + 1;
      for (const item of order.items) {
        if (item.itemKind === "bundle" && item.bundleSelections) {
          bundlePackagesSold += item.quantity;
          bundleRevenue += BUNDLE_PRICE * item.quantity;
          for (const [prodId, count] of Object.entries(item.bundleSelections)) {
            bundleFlavorCounts[prodId] =
              (bundleFlavorCounts[prodId] || 0) + count * item.quantity;
            productSoldCounts[prodId] =
              (productSoldCounts[prodId] || 0) + count * item.quantity;
          }
        } else {
          productSoldCounts[item.product.id] =
            (productSoldCounts[item.product.id] || 0) + item.quantity;
        }
      }
    }

    const topBundleFlavors = Object.entries(bundleFlavorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => ({
        name: products.find((p) => p.id === id)?.name || id,
        count,
      }));

    const topProducts = Object.entries(productSoldCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => ({
        name: products.find((p) => p.id === id)?.name || id,
        count,
      }));

    return {
      todayOrders,
      monthOrders,
      pendingPayment,
      processingCount,
      completedCount,
      cancelledCount,
      totalRevenue,
      dailyRevenue,
      weeklyRevenue,
      monthlyRevenue,
      validTransactionCount: filteredReportOrders.length,
      filteredReportOrders,
      bundlePackagesSold,
      bundleDonutsSold: bundlePackagesSold * BUNDLE_DONUT_COUNT,
      bundleRevenue,
      topBundleFlavors,
      topProducts,
      paymentCounts,
    };
  }, [orders, products, reportStartDate, reportEndDate]);

  // Analitik Pelanggan & Repeat Order Rate
  const customerAnalytics = useMemo(() => {
    // Gabungkan customers terdaftar + UID yang pernah order
    const mapByUid = new Map<
      string,
      {
        uid: string;
        name: string;
        email: string | null;
        phone: string;
        registeredAt: string;
        completedOrders: Order[];
      }
    >();

    for (const c of customers) {
      mapByUid.set(c.uid, {
        uid: c.uid,
        name: c.name,
        email: c.email,
        phone: c.phone,
        registeredAt: c.registeredAt,
        completedOrders: [],
      });
    }

    for (const ord of orders) {
      if (!ord.customerUid) continue;
      if (!mapByUid.has(ord.customerUid)) {
        mapByUid.set(ord.customerUid, {
          uid: ord.customerUid,
          name: ord.customerName,
          email: ord.customerEmail ?? null,
          phone: ord.customerPhone,
          registeredAt: ord.createdAt,
          completedOrders: [],
        });
      }
      // Hanya hitung transaksi selesai & sudah dibayar
      if (ord.status === "selesai" && ord.paymentStatus === "sudah_dibayar") {
        mapByUid.get(ord.customerUid)!.completedOrders.push(ord);
      }
    }

    const enriched = Array.from(mapByUid.values()).map((c) => {
      const completedCount = c.completedOrders.length;
      const totalSpent = c.completedOrders.reduce((s, o) => s + o.total, 0);
      const lastOrderAt =
        c.completedOrders
          .map((o) => o.createdAt)
          .sort()
          .reverse()[0] || null;
      return {
        ...c,
        completedCount,
        totalSpent,
        lastOrderAt,
        segment:
          completedCount >= 2
            ? ("repeat" as const)
            : completedCount === 1
            ? ("new" as const)
            : ("zero" as const),
      };
    });

    const transactingCount = enriched.filter(
      (c) => c.completedCount >= 1
    ).length;
    const newCustomersCount = enriched.filter(
      (c) => c.completedCount === 1
    ).length;
    const repeatCustomersCount = enriched.filter(
      (c) => c.completedCount >= 2
    ).length;
    const repeatOrderRate =
      transactingCount > 0
        ? Math.round((repeatCustomersCount / transactingCount) * 100)
        : 0;

    return {
      all: enriched,
      totalRegistered: enriched.length,
      transactingCount,
      newCustomersCount,
      repeatCustomersCount,
      repeatOrderRate,
    };
  }, [customers, orders]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customerAnalytics.all
      .filter((c) => {
        if (customerFilter !== "all" && c.segment !== customerFilter) {
          return false;
        }
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          (c.email || "").toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.uid.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (customerSort === "most_orders") {
          return b.completedCount - a.completedCount;
        }
        if (customerSort === "highest_spend") {
          return b.totalSpent - a.totalSpent;
        }
        if (customerSort === "last_order") {
          return (b.lastOrderAt || "").localeCompare(a.lastOrderAt || "");
        }
        if (customerSort === "repeat_first") {
          return b.completedCount - a.completedCount;
        }
        return b.registeredAt.localeCompare(a.registeredAt);
      });
  }, [customerAnalytics.all, customerSearch, customerFilter, customerSort]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) {
        return false;
      }
      if (scheduleFilter && o.pickupDate !== scheduleFilter) {
        return false;
      }
      return true;
    });
  }, [orders, orderStatusFilter, scheduleFilter]);

  const handleExportCsv = () => {
    const rows = [
      [
        "No Order",
        "Tanggal",
        "UID Pelanggan",
        "Nama",
        "WhatsApp",
        "Layanan",
        "Jadwal",
        "Metode Bayar",
        "Status Bayar",
        "Status Order",
        "Total",
      ],
      ...analytics.filteredReportOrders.map((o) => [
        o.orderNumber,
        o.createdAt,
        o.customerUid,
        o.customerName,
        o.customerPhone,
        o.orderType,
        `${o.pickupDate} ${o.pickupTime}`,
        o.paymentMethod,
        o.paymentStatus,
        o.status,
        String(o.total),
      ]),
    ];

    const csvContent = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-tuku-donat-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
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
            Dashboard Admin tuku.donat
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Masukkan PIN Admin untuk kelola pesanan, verifikasi pembayaran,
            stok, pelanggan & laporan penjualan.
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
              <p className="text-xs font-semibold text-red-600">{pinError}</p>
            )}
            <button
              type="submit"
              disabled={checkingPin}
              className="w-full rounded-xl bg-caramel py-3 text-xs font-bold text-white shadow disabled:opacity-60"
            >
              {checkingPin ? "Memverifikasi..." : "Buka Dashboard Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-12">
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
                Admin & Analitik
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

        <div className="mt-3 grid grid-cols-4 gap-1 rounded-2xl bg-cream p-1">
          {(
            [
              { id: "summary", label: "Laporan", icon: BarChart3 },
              { id: "orders", label: "Pesanan", icon: ClipboardList },
              { id: "products", label: "Produk", icon: Package },
              { id: "customers", label: "Pelanggan", icon: Users },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold ${
                  tab === item.id
                    ? "bg-espresso text-white"
                    : "text-stone-500"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="space-y-3 p-4">
        {/* TAB 1: RINGKASAN, BUNDLING & LAPORAN PENJUALAN */}
        {tab === "summary" && (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-cream-border bg-white p-3.5 shadow-sm">
                <p className="text-[11px] text-stone-500">
                  Pendapatan Valid (Total)
                </p>
                <p className="mt-1 text-base font-extrabold text-espresso">
                  {formatRupiah(analytics.totalRevenue)}
                </p>
              </div>
              <div className="rounded-2xl border border-cream-border bg-white p-3.5 shadow-sm">
                <p className="text-[11px] text-stone-500">Repeat Order Rate</p>
                <p className="mt-1 text-base font-extrabold text-caramel">
                  {customerAnalytics.repeatOrderRate}%
                </p>
              </div>
              <div className="rounded-2xl border border-cream-border bg-white p-3 shadow-sm">
                <p className="text-[10px] text-stone-500">Pesanan Hari Ini</p>
                <p className="text-sm font-extrabold text-espresso">
                  {analytics.todayOrders} order
                </p>
              </div>
              <div className="rounded-2xl border border-cream-border bg-white p-3 shadow-sm">
                <p className="text-[10px] text-stone-500">Pesanan Bulan Ini</p>
                <p className="text-sm font-extrabold text-espresso">
                  {analytics.monthOrders} order
                </p>
              </div>
            </div>

            {/* Status Ringkas */}
            <div className="grid grid-cols-4 gap-2 rounded-2xl border border-cream-border bg-white p-3 text-center shadow-sm">
              <div>
                <p className="text-[10px] text-stone-500">Tunggu Bayar</p>
                <p className="text-sm font-extrabold text-amber-600">
                  {analytics.pendingPayment}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-stone-500">Diproses</p>
                <p className="text-sm font-extrabold text-espresso">
                  {analytics.processingCount}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-stone-500">Selesai</p>
                <p className="text-sm font-extrabold text-emerald-600">
                  {analytics.completedCount}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-stone-500">Batal</p>
                <p className="text-sm font-extrabold text-red-600">
                  {analytics.cancelledCount}
                </p>
              </div>
            </div>

            {/* Filter Tanggal & Export CSV */}
            <div className="space-y-2.5 rounded-2xl border border-cream-border bg-white p-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-espresso">
                  Laporan Penjualan Valid
                </p>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1 rounded-xl bg-espresso px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input
                  type="date"
                  value={reportStartDate}
                  onChange={(e) => setReportStartDate(e.target.value)}
                  className="rounded-xl border border-cream-border bg-cream px-2.5 py-2 text-[11px]"
                />
                <input
                  type="date"
                  value={reportEndDate}
                  onChange={(e) => setReportEndDate(e.target.value)}
                  className="rounded-xl border border-cream-border bg-cream px-2.5 py-2 text-[11px]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-cream p-2.5 text-center text-[11px]">
                <div>
                  <p className="text-stone-500">Harian</p>
                  <p className="font-bold text-espresso">
                    {formatRupiah(analytics.dailyRevenue)}
                  </p>
                </div>
                <div>
                  <p className="text-stone-500">Mingguan</p>
                  <p className="font-bold text-espresso">
                    {formatRupiah(analytics.weeklyRevenue)}
                  </p>
                </div>
                <div>
                  <p className="text-stone-500">Bulanan</p>
                  <p className="font-bold text-espresso">
                    {formatRupiah(analytics.monthlyRevenue)}
                  </p>
                </div>
              </div>

              <div className="text-xs text-stone-600">
                <p>
                  Transaksi valid:{" "}
                  <strong>{analytics.validTransactionCount}</strong> • QRIS:{" "}
                  <strong>{analytics.paymentCounts.qris}</strong> • Transfer:{" "}
                  <strong>{analytics.paymentCounts.transfer}</strong> • Tunai:{" "}
                  <strong>{analytics.paymentCounts.cash}</strong>
                </p>
              </div>
            </div>

            {/* Manajemen Bundling 10K */}
            <div className="space-y-2 rounded-2xl border border-cream-border bg-white p-3.5 shadow-sm">
              <p className="text-xs font-bold text-espresso">
                Analitik Paket Bundling 10K
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-xl bg-caramel-soft p-2">
                  <p className="text-stone-600">Paket Terjual</p>
                  <p className="text-sm font-extrabold text-caramel">
                    {analytics.bundlePackagesSold}
                  </p>
                </div>
                <div className="rounded-xl bg-cream p-2">
                  <p className="text-stone-600">Total Donat</p>
                  <p className="text-sm font-extrabold text-espresso">
                    {analytics.bundleDonutsSold}
                  </p>
                </div>
                <div className="rounded-xl bg-cream p-2">
                  <p className="text-stone-600">Omzet Bundling</p>
                  <p className="text-sm font-extrabold text-espresso">
                    {formatRupiah(analytics.bundleRevenue)}
                  </p>
                </div>
              </div>
              {analytics.topBundleFlavors.length > 0 && (
                <div className="pt-1 text-xs">
                  <p className="mb-1 text-[11px] font-semibold text-stone-500">
                    Varian Paling Sering Dipilih di Bundling:
                  </p>
                  {analytics.topBundleFlavors.map((item) => (
                    <div
                      key={item.name}
                      className="flex justify-between py-0.5"
                    >
                      <span>{item.name}</span>
                      <span className="font-bold">{item.count} pcs</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Produk Terlaris */}
            {analytics.topProducts.length > 0 && (
              <div className="space-y-1.5 rounded-2xl border border-cream-border bg-white p-3.5 text-xs shadow-sm">
                <p className="font-bold text-espresso">Produk Terlaris</p>
                {analytics.topProducts.map((item) => (
                  <div key={item.name} className="flex justify-between py-0.5">
                    <span>{item.name}</span>
                    <span className="font-bold">{item.count} pcs</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB 2: MANAJEMEN PESANAN & VERIFIKASI PEMBAYARAN */}
        {tab === "orders" && (
          <>
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-cream-border bg-white p-3 text-xs">
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="rounded-xl border border-cream-border bg-cream px-2.5 py-2 outline-none"
              >
                <option value="all">Semua Status</option>
                {STATUS_FLOW.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={scheduleFilter}
                onChange={(e) => setScheduleFilter(e.target.value)}
                className="rounded-xl border border-cream-border bg-cream px-2.5 py-2 outline-none"
              />
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-cream-border bg-white p-8 text-center text-xs text-stone-500">
                Tidak ada pesanan sesuai filter.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl border border-cream-border bg-white p-4 shadow-card"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-caramel-soft px-2 py-0.5 font-mono text-[10px] font-bold text-caramel">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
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
                      <p className="mt-1 text-xs font-bold text-espresso">
                        {order.customerName} • {order.customerPhone}
                      </p>
                      <p className="text-[10px] text-stone-400">
                        UID: {order.customerUid}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {order.orderType.toUpperCase()} • {order.pickupDate}{" "}
                        {order.pickupTime} •{" "}
                        {order.paymentMethod.toUpperCase()}
                      </p>
                      {order.paymentProof && (
                        <p className="mt-0.5 text-[11px] font-medium text-caramel">
                          Bukti/Ref: {order.paymentProof}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-extrabold text-espresso">
                      {formatRupiah(order.total)}
                    </span>
                  </div>

                  <div className="my-3 rounded-2xl bg-cream p-2.5 text-xs">
                    {order.items.map((item) => {
                      const opts = formatCartItemOptions(item, products);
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

                  {/* Verifikasi Pembayaran */}
                  <div className="mb-2.5 flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updatePaymentStatus(order.id, "sudah_dibayar")
                      }
                      className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-[11px] font-bold text-white"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verifikasi Lunas
                    </button>
                    <button
                      type="button"
                      onClick={() => updatePaymentStatus(order.id, "ditolak")}
                      className="rounded-xl bg-red-50 px-3 py-2 text-[11px] font-bold text-red-600"
                    >
                      Tolak
                    </button>
                    <a
                      href={buildWhatsAppOrderUrl(order, products)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-700"
                      aria-label="Hubungi WhatsApp"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                  </div>

                  {/* Ubah Status Pesanan */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {STATUS_FLOW.map((s) => {
                      const active = order.status === s.key;
                      return (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() => updateOrderStatus(order.id, s.key)}
                          className={`rounded-xl py-1.5 text-[10px] font-bold transition ${
                            active
                              ? s.key === "dibatalkan"
                                ? "bg-red-600 text-white"
                                : "bg-caramel text-white shadow-sm"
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
            )}
          </>
        )}

        {/* TAB 3: KELOLA PRODUK & TAMPILAN MENU */}
        {tab === "products" && (
          <>
            <div className="rounded-2xl border border-cream-border bg-white p-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-espresso">
                    Tampilan Menu Pelanggan
                  </p>
                  <p className="text-[11px] text-stone-500">
                    Pilih Grid (2 kolom) atau List memanjang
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
              Tambah Produk Baru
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

        {/* TAB 4: ANALISIS PELANGGAN & REPEAT ORDER */}
        {tab === "customers" && (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-cream-border bg-white p-3 shadow-sm">
                <p className="text-[10px] text-stone-500">
                  Pelanggan Terdaftar
                </p>
                <p className="text-sm font-extrabold text-espresso">
                  {customerAnalytics.totalRegistered}
                </p>
              </div>
              <div className="rounded-2xl border border-cream-border bg-white p-3 shadow-sm">
                <p className="text-[10px] text-stone-500">
                  Pernah Bertransaksi
                </p>
                <p className="text-sm font-extrabold text-espresso">
                  {customerAnalytics.transactingCount}
                </p>
              </div>
              <div className="rounded-2xl border border-cream-border bg-white p-3 shadow-sm">
                <p className="text-[10px] text-stone-500">
                  Pelanggan Baru (1x)
                </p>
                <p className="text-sm font-extrabold text-espresso">
                  {customerAnalytics.newCustomersCount}
                </p>
              </div>
              <div className="rounded-2xl border border-cream-border bg-white p-3 shadow-sm">
                <p className="text-[10px] text-stone-500">
                  Repeat Order (≥ 2x)
                </p>
                <p className="text-sm font-extrabold text-caramel">
                  {customerAnalytics.repeatCustomersCount} (
                  {customerAnalytics.repeatOrderRate}%)
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-cream-border bg-white p-3 text-xs">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Cari nama, email, WA, atau UID..."
                  className="w-full rounded-xl border border-cream-border bg-cream py-2 pl-9 pr-3 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={customerFilter}
                  onChange={(e) =>
                    setCustomerFilter(
                      e.target.value as "all" | "new" | "repeat" | "zero"
                    )
                  }
                  className="rounded-xl border border-cream-border bg-cream px-2.5 py-2 outline-none"
                >
                  <option value="all">Semua Pelanggan</option>
                  <option value="repeat">Repeat Order (≥2x)</option>
                  <option value="new">Pelanggan Baru (1x)</option>
                  <option value="zero">Belum Transaksi</option>
                </select>

                <select
                  value={customerSort}
                  onChange={(e) =>
                    setCustomerSort(e.target.value as CustomerSort)
                  }
                  className="rounded-xl border border-cream-border bg-cream px-2.5 py-2 outline-none"
                >
                  <option value="newest">Pelanggan Terbaru</option>
                  <option value="most_orders">Paling Sering Beli</option>
                  <option value="highest_spend">Belanja Terbesar</option>
                  <option value="last_order">Transaksi Terakhir</option>
                  <option value="repeat_first">Repeat Order Dulu</option>
                </select>
              </div>
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-cream-border bg-white p-6 text-center text-xs text-stone-500">
                Belum ada data pelanggan terdaftar.
              </div>
            ) : (
              filteredCustomers.map((c) => (
                <div
                  key={c.uid}
                  className="rounded-2xl border border-cream-border bg-white p-3.5 text-xs shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-espresso">{c.name}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            c.segment === "repeat"
                              ? "bg-caramel-soft text-caramel"
                              : c.segment === "new"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-stone-100 text-stone-500"
                          }`}
                        >
                          {c.segment === "repeat"
                            ? "Repeat Order"
                            : c.segment === "new"
                            ? "Pelanggan Baru"
                            : "Terdaftar"}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500">
                        {c.email || "-"} • {c.phone || "-"}
                      </p>
                      <p className="font-mono text-[10px] text-stone-400">
                        UID: {c.uid}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-espresso">
                        {formatRupiah(c.totalSpent)}
                      </p>
                      <p className="text-[10px] text-stone-500">
                        {c.completedCount} transaksi selesai
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>

      {/* Modal Tambah / Edit Produk */}
      {(editingProduct || isAddingNew) && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55">
          <div className="animate-slide-up w-full max-w-[430px] rounded-t-3xl bg-cream p-5 pb-8 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-espresso">
                {isAddingNew ? "Tambah Produk Baru" : "Edit Produk"}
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
                  Nama Produk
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
                    <option value="minuman">Minuman</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-espresso">
                  URL Foto Produk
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
                Tampilkan badge &ldquo;Terlaris / Favorit&rdquo;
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
