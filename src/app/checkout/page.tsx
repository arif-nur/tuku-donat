"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Store,
  Bike,
  TicketPercent,
  Trash2,
  Minus,
  Plus,
  QrCode,
  Wallet,
  Banknote,
  Check,
  X,
  MessageCircle,
  Lock,
} from "lucide-react";
import { OUTLETS, VOUCHERS } from "@/data/mockData";
import { useAppStore } from "@/store/useAppStore";
import {
  buildWhatsAppOrderUrl,
  formatCartItemOptions,
  formatRupiah,
} from "@/lib/utils";
import { PaymentMethod } from "@/types";

export default function CheckoutPage() {
  const router = useRouter();
  const authUser = useAppStore((s) => s.authUser);
  const authReady = useAppStore((s) => s.authReady);
  const cart = useAppStore((s) => s.cart);
  const orderType = useAppStore((s) => s.orderType);
  const setOrderType = useAppStore((s) => s.setOrderType);
  const selectedOutletId = useAppStore((s) => s.selectedOutletId);
  const appliedVoucherCode = useAppStore((s) => s.appliedVoucherCode);
  const member = useAppStore((s) => s.member);
  const updateCartQty = useAppStore((s) => s.updateCartQty);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const applyVoucher = useAppStore((s) => s.applyVoucher);
  const createOrder = useAppStore((s) => s.createOrder);

  const [pickupTime, setPickupTime] = useState("Secepatnya (~15 menit)");
  const [customerName, setCustomerName] = useState(member.name);
  const [customerPhone, setCustomerPhone] = useState(member.phone);
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qris");
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [manualVoucher, setManualVoucher] = useState("");
  const [voucherMsg, setVoucherMsg] = useState<string | null>(null);
  const [sendWhatsApp, setSendWhatsApp] = useState(true);

  const outlet = OUTLETS.find((o) => o.id === selectedOutletId) || OUTLETS[0];
  const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const deliveryFee = orderType === "delivery" ? 10000 : 0;

  const activeVoucher = appliedVoucherCode
    ? VOUCHERS.find((v) => v.code === appliedVoucherCode)
    : undefined;
  const discount =
    activeVoucher && subtotal >= activeVoucher.minPurchase
      ? activeVoucher.discountAmount
      : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);
  const estimatedPoints = Math.max(5, Math.floor(total / 2500));

  const handleApplyCode = (code: string) => {
    const res = applyVoucher(code);
    setVoucherMsg(res.message);
    if (res.ok) {
      setTimeout(() => {
        setVoucherModalOpen(false);
        setVoucherMsg(null);
      }, 650);
    }
  };

  const handleSubmitOrder = () => {
    if (cart.length === 0) return;
    if (orderType === "delivery" && !address.trim()) {
      alert("Isi alamat pengiriman dulu ya kak.");
      return;
    }

    const order = createOrder({
      pickupTime: orderType === "pickup" ? pickupTime : "Diantar kurir",
      customerName,
      customerPhone,
      address: orderType === "delivery" ? address : undefined,
      paymentMethod,
    });

    if (!order) return;

    if (sendWhatsApp) {
      const waUrl = buildWhatsAppOrderUrl(order);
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
          <TicketPercent className="h-8 w-8" />
        </div>
        <h2 className="text-base font-bold text-espresso">
          Keranjangmu masih kosong
        </h2>
        <p className="mt-1 text-xs text-stone-500">
          Yuk pilih donat hangat atau kopi susu favoritmu dulu!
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
            Konfirmasi Pesanan
          </h1>
          <p className="text-[11px] text-stone-500">{outlet.name}</p>
        </div>
      </header>

      <div className="space-y-4 p-4">
        {/* Service Type & Details */}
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

            {orderType === "pickup" ? (
              <div>
                <p className="mb-1.5 font-semibold text-espresso">
                  Waktu Pengambilan
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    "Secepatnya (~15 menit)",
                    "30 Menit Lagi",
                    "1 Jam Lagi",
                  ].map((slot) => (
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
                  ))}
                </div>
              </div>
            ) : (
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
              const opts = formatCartItemOptions(item);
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
                          onClick={() => updateCartQty(item.cartId, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartId, 1)}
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

        {/* Voucher Selector */}
        <section className="rounded-3xl border border-cream-border bg-white p-4 shadow-card">
          <button
            type="button"
            onClick={() => setVoucherModalOpen(true)}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-caramel-soft text-caramel">
                <TicketPercent className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-espresso">
                  {activeVoucher
                    ? `Voucher ${activeVoucher.code} Terpasang`
                    : "Pakai Voucher Promo"}
                </p>
                <p className="text-[11px] text-stone-500">
                  {activeVoucher && discount > 0
                    ? `Hemat ${formatRupiah(discount)}`
                    : "Pilih kupon diskon agar lebih hemat"}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-caramel">
              {activeVoucher ? "Ganti" : "Pilih"}
            </span>
          </button>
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
                label: "QRIS (Dana, OVO, GoPay, BCA)",
                icon: QrCode,
              },
              {
                id: "transfer" as const,
                label: "Transfer Bank (BCA / BRI / Mandiri)",
                icon: Wallet,
              },
              {
                id: "cashier" as const,
                label: "Bayar di Kasir Outlet",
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

          <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-50 p-2.5 text-xs font-medium text-emerald-800">
            <input
              type="checkbox"
              checked={sendWhatsApp}
              onChange={(e) => setSendWhatsApp(e.target.checked)}
              className="accent-emerald-600"
            />
            <MessageCircle className="h-4 w-4 shrink-0" />
            Otomatis kirim struk pesanan ke WhatsApp Outlet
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
          {discount > 0 && (
            <div className="flex justify-between font-semibold text-emerald-600">
              <span>Diskon Voucher</span>
              <span>-{formatRupiah(discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-cream-border pt-2 text-sm font-extrabold text-espresso">
            <span>Total Bayar</span>
            <span>{formatRupiah(total)}</span>
          </div>
          <p className="text-[11px] font-medium text-caramel">
            + Kamu bakal dapat {estimatedPoints} Donat Poin dari transaksi ini
          </p>
        </section>
      </div>

      {/* Bottom Sticky Pay CTA */}
      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-cream-border bg-white p-4">
        <button
          type="button"
          onClick={handleSubmitOrder}
          className="w-full rounded-2xl bg-caramel py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-caramel-hover"
        >
          Pesan Sekarang • {formatRupiah(total)}
        </button>
      </div>

      {/* Voucher Modal */}
      {voucherModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55">
          <div className="animate-slide-up w-full max-w-[430px] rounded-t-3xl bg-cream p-5 pb-8">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-espresso">
                Pilih Voucher Promo
              </h3>
              <button
                onClick={() => setVoucherModalOpen(false)}
                className="rounded-full bg-white p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-3 flex gap-2">
              <input
                type="text"
                value={manualVoucher}
                onChange={(e) => setManualVoucher(e.target.value)}
                placeholder="Masukkan kode promo (misal: TUKUBARU)"
                className="flex-1 rounded-xl border border-cream-border bg-white px-3 py-2 text-xs uppercase outline-none focus:border-caramel"
              />
              <button
                type="button"
                onClick={() => handleApplyCode(manualVoucher)}
                className="rounded-xl bg-espresso px-4 py-2 text-xs font-bold text-white"
              >
                Pakai
              </button>
            </div>

            {voucherMsg && (
              <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                {voucherMsg}
              </p>
            )}

            <div className="space-y-2.5">
              {VOUCHERS.map((v) => {
                const eligible = subtotal >= v.minPurchase;
                return (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-2xl border border-cream-border bg-white p-3"
                  >
                    <div className="pr-3">
                      <span className="rounded bg-caramel-soft px-2 py-0.5 font-mono text-[10px] font-bold text-caramel">
                        {v.code}
                      </span>
                      <p className="mt-1 text-xs font-bold text-espresso">
                        {v.title}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {v.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!eligible}
                      onClick={() => handleApplyCode(v.code)}
                      className="shrink-0 rounded-xl bg-caramel px-3 py-1.5 text-xs font-bold text-white disabled:bg-stone-200 disabled:text-stone-400"
                    >
                      Pakai
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
