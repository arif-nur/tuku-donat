"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Store,
  Bike,
  Trash2,
  Minus,
  Plus,
  QrCode,
  Wallet,
  Banknote,
  Check,
  MessageCircle,
  Lock,
  Calendar,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";
import { OUTLETS } from "@/data/mockData";
import { useAppStore } from "@/store/useAppStore";
import {
  buildWhatsAppOrderUrl,
  formatCartItemOptions,
  formatRupiah,
} from "@/lib/utils";
import { PaymentMethod } from "@/types";

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const authUser = useAppStore((s) => s.authUser);
  const authReady = useAppStore((s) => s.authReady);
  const products = useAppStore((s) => s.products);
  const cart = useAppStore((s) => s.cart);
  const orderType = useAppStore((s) => s.orderType);
  const setOrderType = useAppStore((s) => s.setOrderType);
  const selectedOutletId = useAppStore((s) => s.selectedOutletId);
  const member = useAppStore((s) => s.member);
  const updateCartQty = useAppStore((s) => s.updateCartQty);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const createOrder = useAppStore((s) => s.createOrder);

  const today = getTodayDateString();
  const [pickupDate, setPickupDate] = useState(today);
  const [pickupTime, setPickupTime] = useState("10:00 - 12:00");
  const [customerName, setCustomerName] = useState(member.name);
  const [customerPhone, setCustomerPhone] = useState(member.phone);
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qris");
  const [paymentProof, setPaymentProof] = useState("");
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
  const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const deliveryFee = orderType === "delivery" ? 10000 : 0;
  const total = Math.max(0, subtotal + deliveryFee);
  const estimatedPoints = Math.max(5, Math.floor(total / 2000));

  const handleQtyChange = (cartId: string, delta: number) => {
    setErrorMsg(null);
    const ok = updateCartQty(cartId, delta);
    if (!ok) {
      setErrorMsg("Jumlah melebihi stok varian yang tersedia.");
    }
  };

  const handleSubmitOrder = async () => {
    if (isSubmitting || cart.length === 0 || !authUser) return;
    setErrorMsg(null);

    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg("Nama dan nomor WhatsApp wajib diisi.");
      return;
    }

    if (!pickupDate || pickupDate < today) {
      setErrorMsg("Tanggal pre-order tidak boleh di masa lalu.");
      return;
    }

    if (orderType === "delivery" && !address.trim()) {
      setErrorMsg("Isi alamat pengiriman dulu ya kak.");
      return;
    }

    setIsSubmitting(true);
    try {
      const validateRes = await fetch("/api/orders/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerUid: authUser.uid,
          orderType,
          items: cart,
        }),
      });
      const validateJson = (await validateRes.json()) as {
        ok: boolean;
        error?: string;
      };
      if (!validateRes.ok || !validateJson.ok) {
        setErrorMsg(validateJson.error || "Validasi pesanan gagal.");
        setIsSubmitting(false);
        return;
      }
    } catch {
      // Offline fallback: lanjutkan validasi lokal di store
    }

    const result = createOrder({
      pickupDate,
      pickupTime: orderType === "pickup" ? pickupTime : `Delivery (${pickupTime})`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address: orderType === "delivery" ? address.trim() : undefined,
      paymentMethod,
      paymentProof: paymentMethod === "cash" ? undefined : paymentProof.trim(),
    });

    if (!result.ok) {
      setErrorMsg(result.error);
      setIsSubmitting(false);
      return;
    }

    if (sendWhatsApp) {
      const waUrl = buildWhatsAppOrderUrl(result.order, products);
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
    router.push("/orders");
  };

  if (!authReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 text-xs font-semibold text-espresso">
        Memeriksa status login...
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-espresso text-white shadow">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="text-base font-extrabold text-espresso">
          Masuk Dulu untuk Memesan
        </h2>
        <p className="mt-1.5 max-w-[280px] text-xs leading-relaxed text-stone-500">
          Daftar atau masuk akun tuku.donat agar pesananmu tercatat dan kamu
          langsung dapat Donat Poin.
        </p>
        <Link
          href="/login?redirect=/checkout"
          className="mt-5 w-full max-w-[260px] rounded-2xl bg-caramel px-6 py-3 text-xs font-extrabold text-white shadow"
        >
          Masuk / Daftar Sekarang
        </Link>
        <Link
          href="/menu"
          className="mt-3 text-xs font-semibold text-stone-500 hover:text-espresso"
        >
          Kembali ke Menu
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-caramel-soft text-caramel">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="text-base font-bold text-espresso">
          Keranjangmu masih kosong
        </h2>
        <p className="mt-1 text-xs text-stone-500">
          Pilih donat satuan atau Paket Bundling 3 Donat Rp10.000 dulu ya!
        </p>
        <Link
          href="/menu"
          className="mt-5 rounded-2xl bg-caramel px-6 py-3 text-xs font-bold text-white shadow"
        >
          Lihat Daftar Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-32">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-cream-border bg-white px-4 py-3.5">
        <button
          onClick={() => router.back()}
          className="rounded-full bg-cream p-2 text-espresso"
          aria-label="Kembali"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-sm font-extrabold text-espresso">
            Konfirmasi Pre-Order
          </h1>
          <p className="text-[11px] text-stone-500">{outlet.name}</p>
        </div>
      </header>

      <div className="space-y-4 p-4">
        {errorMsg && (
          <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Service Type & Pre-Order Schedule */}
        <section className="rounded-3xl border border-cream-border bg-white p-4 shadow-card">
          <div className="mb-3 grid grid-cols-2 gap-2 rounded-2xl bg-cream p-1">
            <button
              type="button"
              onClick={() => setOrderType("pickup")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold ${
                orderType === "pickup"
                  ? "bg-espresso text-white"
                  : "text-stone-500"
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              Pick-up
            </button>
            <button
              type="button"
              onClick={() => setOrderType("delivery")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold ${
                orderType === "delivery"
                  ? "bg-espresso text-white"
                  : "text-stone-500"
              }`}
            >
              <Bike className="h-3.5 w-3.5" />
              Delivery
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama Pemesan"
                className="rounded-xl border border-cream-border bg-cream px-3 py-2.5 text-espresso outline-none focus:border-caramel"
              />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="No. WhatsApp"
                className="rounded-xl border border-cream-border bg-cream px-3 py-2.5 text-espresso outline-none focus:border-caramel"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 font-semibold text-espresso">
                <Calendar className="h-3.5 w-3.5 text-caramel" />
                Tanggal Pre-Order ({orderType === "pickup" ? "Ambil" : "Kirim"})
              </label>
              <input
                type="date"
                min={today}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full rounded-xl border border-cream-border bg-cream px-3 py-2.5 text-espresso outline-none focus:border-caramel"
              />
            </div>

            <div>
              <p className="mb-1.5 font-semibold text-espresso">
                Slot Waktu {orderType === "pickup" ? "Pengambilan" : "Pengiriman"}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {["10:00 - 12:00", "13:00 - 15:00", "16:00 - 19:00"].map(
                  (slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setPickupTime(slot)}
                      className={`rounded-xl border px-2 py-2 text-[11px] font-semibold ${
                        pickupTime === slot
                          ? "border-caramel bg-caramel-soft text-caramel"
                          : "border-cream-border text-stone-600"
                      }`}
                    >
                      {slot}
                    </button>
                  )
                )}
              </div>
            </div>

            {orderType === "delivery" && (
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Alamat lengkap pengiriman + patokan rumah..."
                className="w-full rounded-xl border border-cream-border bg-cream p-3 text-espresso outline-none focus:border-caramel"
              />
            )}
          </div>
        </section>

        {/* Cart Items */}
        <section className="rounded-3xl border border-cream-border bg-white p-4 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-espresso">
              Daftar Pesanan
            </h2>
            <Link
              href="/menu"
              className="text-xs font-bold text-caramel hover:underline"
            >
              + Tambah Menu
            </Link>
          </div>
          <div className="divide-y divide-cream-border">
            {cart.map((item) => {
              const opts = formatCartItemOptions(item, products);
              return (
                <div key={item.cartId} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-2.5">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-espresso">
                          {item.product.name}
                        </p>
                        {opts && (
                          <p className="mt-0.5 text-[11px] text-stone-500">
                            {opts}
                          </p>
                        )}
                        <p className="mt-1 text-xs font-extrabold text-caramel">
                          {formatRupiah(item.totalPrice)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartId)}
                        className="text-stone-400 hover:text-red-500"
                        aria-label="Hapus item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <div className="flex items-center gap-2 rounded-lg border border-cream-border px-2 py-1">
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.cartId, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.cartId, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Payment Method */}
        <section className="rounded-3xl border border-cream-border bg-white p-4 shadow-card">
          <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-espresso">
            Metode Pembayaran
          </h2>
          <div className="space-y-2">
            {[
              {
                id: "qris" as const,
                label: "QRIS (Dana, OVO, GoPay, Mobile Banking)",
                icon: QrCode,
              },
              {
                id: "transfer" as const,
                label: "Transfer Bank (BCA / BRI / Mandiri)",
                icon: Wallet,
              },
              {
                id: "cash" as const,
                label: "Tunai saat Pengambilan (Cash on Pickup)",
                icon: Banknote,
              },
            ].map((m) => {
              const Icon = m.icon;
              const selected = paymentMethod === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3 text-xs font-semibold ${
                    selected
                      ? "border-caramel bg-caramel-soft/60 text-espresso"
                      : "border-cream-border text-stone-600"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-caramel" />
                    {m.label}
                  </span>
                  {selected && <Check className="h-4 w-4 text-caramel" />}
                </button>
              );
            })}
          </div>

          {paymentMethod !== "cash" && (
            <div className="mt-3 space-y-1.5 rounded-2xl border border-cream-border bg-cream p-3 text-xs">
              <p className="font-bold text-espresso">
                Referensi / Bukti Pembayaran (Opsional)
              </p>
              <input
                type="text"
                value={paymentProof}
                onChange={(e) => setPaymentProof(e.target.value)}
                placeholder="Contoh: No. Ref Transfer / Nama Pengirim / Link Bukti"
                className="w-full rounded-xl border border-cream-border bg-white px-3 py-2 text-xs outline-none focus:border-caramel"
              />
              <p className="text-[10px] text-stone-500">
                Status pembayaran baru ditandai lunas setelah diverifikasi oleh
                Admin.
              </p>
            </div>
          )}

          <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-50 p-2.5 text-xs font-medium text-emerald-800">
            <input
              type="checkbox"
              checked={sendWhatsApp}
              onChange={(e) => setSendWhatsApp(e.target.checked)}
              className="accent-emerald-600"
            />
            <MessageCircle className="h-4 w-4 shrink-0" />
            Otomatis kirim detail pre-order ke WhatsApp Outlet
          </label>
        </section>

        {/* Summary */}
        <section className="space-y-2 rounded-3xl border border-cream-border bg-white p-4 text-xs shadow-card">
          <div className="flex justify-between text-stone-500">
            <span>Subtotal</span>
            <span>{formatRupiah(subtotal)}</span>
          </div>
          {deliveryFee > 0 && (
            <div className="flex justify-between text-stone-500">
              <span>Ongkos Kirim</span>
              <span>{formatRupiah(deliveryFee)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-cream-border pt-2 text-sm font-extrabold text-espresso">
            <span>Total Bayar</span>
            <span>{formatRupiah(total)}</span>
          </div>
          <p className="text-[11px] font-medium text-caramel">
            + Estimasi {estimatedPoints} Donat Poin setelah transaksi selesai
          </p>
        </section>
      </div>

      {/* Bottom Sticky Pay CTA */}
      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-cream-border bg-white p-4">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleSubmitOrder}
          className="w-full rounded-2xl bg-caramel py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-caramel-hover disabled:opacity-60"
        >
          {isSubmitting
            ? "Memproses Pesanan..."
            : `Pesan Sekarang • ${formatRupiah(total)}`}
        </button>
      </div>
    </div>
  );
}
