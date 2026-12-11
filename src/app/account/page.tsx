"use client";

import { useState } from "react";
import Link from "next/link";
import {
  QrCode,
  ShieldCheck,
  MessageCircle,
  Sparkles,
  Check,
  ChevronRight,
  LogIn,
  LogOut,
  Package,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { useAppStore } from "@/store/useAppStore";
import { formatRupiah, getTierInfo } from "@/lib/utils";
import { MemberQrModal } from "@/components/MemberQrModal";

export default function AccountPage() {
  const authUser = useAppStore((s) => s.authUser);
  const logoutUser = useAppStore((s) => s.logoutUser);
  const member = useAppStore((s) => s.member);
  const allOrders = useAppStore((s) => s.orders);
  const updateMemberProfile = useAppStore((s) => s.updateMemberProfile);

  const [name, setName] = useState(member.name);
  const [phone, setPhone] = useState(member.phone);
  const [saved, setSaved] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const myOrders = authUser
    ? allOrders.filter((o) => o.customerUid === authUser.uid)
    : [];
  const completedCount = myOrders.filter((o) => o.status === "selesai").length;
  const totalSpent = myOrders
    .filter((o) => o.status !== "dibatalkan" && o.paymentStatus === "sudah_dibayar")
    .reduce((sum, o) => sum + o.total, 0);

  const tierInfo = getTierInfo(member.points);
  const waNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "62882017611306";

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMemberProfile(name, phone);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleLogout = async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth).catch(() => undefined);
    }
    logoutUser();
  };

  return (
    <div className="space-y-4 p-4 pb-10">
      <header className="pt-1">
        <h1 className="text-base font-extrabold text-espresso">
          Akun & Member
        </h1>
      </header>

      {/* Auth Status Banner */}
      {!authUser ? (
        <Link
          href="/login?redirect=/account"
          className="flex items-center justify-between rounded-2xl border border-caramel/30 bg-caramel-soft p-4 text-xs"
        >
          <div>
            <p className="font-extrabold text-espresso">
              Belum Masuk Akun Member
            </p>
            <p className="mt-0.5 text-[11px] text-stone-600">
              Masuk atau daftar via Firebase untuk mulai pesan donat.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-xl bg-caramel px-3 py-2 font-bold text-white">
            <LogIn className="h-3.5 w-3.5" />
            Masuk
          </span>
        </Link>
      ) : (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs">
          <div>
            <p className="font-bold text-emerald-900">
              Login Aktif {authUser.isDemo ? "(Demo Lokal)" : "(Firebase)"}
            </p>
            <p className="text-[11px] text-emerald-700">{authUser.email}</p>
            <p className="font-mono text-[10px] text-emerald-600">
              UID: {authUser.uid.slice(0, 12)}...
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 font-bold text-red-600 shadow-sm"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      )}

      {/* Member Summary Card */}
      <div className="rounded-3xl bg-espresso p-5 text-white shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
              <Sparkles className="h-3 w-3" />
              Member {tierInfo.tier}
            </span>
            <h2 className="mt-2 text-lg font-extrabold">{member.name}</h2>
            <p className="font-mono text-xs text-stone-300">
              {member.memberCode}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="flex flex-col items-center gap-1 rounded-2xl bg-white/15 p-3 text-xs font-semibold"
          >
            <QrCode className="h-6 w-6" />
            <span>QR Saya</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-black/20 p-3 text-center text-xs">
          <div>
            <p className="text-[10px] text-stone-300">Poin</p>
            <p className="font-extrabold text-amber-300">{member.points}</p>
          </div>
          <div>
            <p className="text-[10px] text-stone-300">Selesai</p>
            <p className="font-extrabold text-white">{completedCount}x</p>
          </div>
          <div>
            <p className="text-[10px] text-stone-300">Belanja</p>
            <p className="font-extrabold text-white">
              {formatRupiah(totalSpent)}
            </p>
          </div>
        </div>
      </div>

      {/* Info Promo Resmi */}
      <div className="flex items-center gap-3 rounded-2xl border border-cream-border bg-white p-3.5 shadow-sm">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-caramel-soft text-caramel">
          <Package className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-bold text-espresso">
            Promo Resmi: Paket Bundling 10K
          </p>
          <p className="text-[11px] text-stone-500">
            Pilih tepat 3 donat varian bebas hanya Rp10.000 di halaman Menu.
          </p>
        </div>
      </div>

      {/* Edit Profile Form */}
      <form
        onSubmit={handleSave}
        className="space-y-3 rounded-3xl border border-cream-border bg-white p-4 shadow-card"
      >
        <h3 className="text-xs font-extrabold uppercase tracking-wide text-espresso">
          Profil Pelanggan
        </h3>
        <div className="space-y-2 text-xs">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Lengkap"
            className="w-full rounded-xl border border-cream-border bg-cream px-3 py-2.5 text-espresso outline-none focus:border-caramel"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nomor WhatsApp"
            className="w-full rounded-xl border border-cream-border bg-cream px-3 py-2.5 text-espresso outline-none focus:border-caramel"
          />
        </div>
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-caramel py-2.5 text-xs font-bold text-white"
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" />
              Profil Tersimpan!
            </>
          ) : (
            "Simpan Profil"
          )}
        </button>
      </form>

      {/* Shortcuts: Admin Kasir & CS WhatsApp */}
      <div className="space-y-2">
        <Link
          href="/admin"
          className="flex items-center justify-between rounded-2xl border border-cream-border bg-white p-3.5 text-xs font-bold text-espresso shadow-sm"
        >
          <span className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-caramel" />
            Masuk Mode Kasir / Admin Outlet
          </span>
          <ChevronRight className="h-4 w-4 text-stone-400" />
        </Link>

        <a
          href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
            "Halo admin tuku.donat, saya butuh bantuan terkait pesanan."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-2xl border border-cream-border bg-white p-3.5 text-xs font-bold text-espresso shadow-sm"
        >
          <span className="flex items-center gap-2.5">
            <MessageCircle className="h-4 w-4 text-emerald-600" />
            Hubungi Admin via WhatsApp
          </span>
          <ChevronRight className="h-4 w-4 text-stone-400" />
        </a>
      </div>

      <MemberQrModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
