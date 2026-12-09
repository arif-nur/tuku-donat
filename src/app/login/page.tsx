"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Lock,
  User,
  Phone,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import {
  getFirebaseAuth,
  googleProvider,
  isFirebaseConfigured,
} from "@/lib/firebase";
import { useAppStore } from "@/store/useAppStore";

function getFriendlyAuthError(code: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email atau password salah. Cek kembali ya kak.";
    case "auth/email-already-in-use":
      return "Email sudah terdaftar. Silakan pindah ke tab Masuk.";
    case "auth/weak-password":
      return "Password minimal 6 karakter.";
    case "auth/invalid-email":
      return "Format email tidak valid.";
    case "auth/popup-closed-by-user":
      return "Login Google dibatalkan.";
    default:
      return "Gagal memproses autentikasi. Coba lagi sebentar.";
  }
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";

  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const updateMemberProfile = useAppStore((s) => s.updateMemberProfile);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const firebaseReady = isFirebaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg(
        "Konfigurasi Firebase belum diisi di .env.local. Gunakan Mode Demo di bawah untuk tes lokal."
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === "register") {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        updateMemberProfile(name.trim() || "Sobat Donat", phone.trim());
        setAuthUser({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: name.trim() || cred.user.displayName,
          phone: phone.trim() || undefined,
        });
      } else {
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        setAuthUser({
          uid: cred.user.uid,
          email: cred.user.email,
          displayName: cred.user.displayName,
        });
      }
      router.push(redirectTo);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: string }).code)
          : "";
      setErrorMsg(getFriendlyAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg(
        "Konfigurasi Firebase belum diisi di .env.local. Gunakan Mode Demo di bawah untuk tes lokal."
      );
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      setAuthUser({
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cred.user.displayName,
      });
      router.push(redirectTo);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: string }).code)
          : "";
      setErrorMsg(getFriendlyAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    const demoName = name.trim() || "Sobat Donat";
    const demoPhone = phone.trim() || "0882017611306";
    updateMemberProfile(demoName, demoPhone);
    setAuthUser({
      uid: `demo-${Date.now()}`,
      email: email.trim() || "member@tukudonat.id",
      displayName: demoName,
      phone: demoPhone,
      isDemo: true,
    });
    router.push(redirectTo);
  };

  return (
    <div className="min-h-dvh bg-cream p-5 pb-12">
      <header className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-espresso shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Beranda
        </Link>
        <span className="inline-flex items-center gap-1 rounded-full bg-caramel-soft px-3 py-1 text-[11px] font-bold text-caramel">
          <Sparkles className="h-3.5 w-3.5" />
          Member tuku.donat
        </span>
      </header>

      <div className="mb-6">
        <div className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-espresso text-lg font-black text-white">
          t.
        </div>
        <h1 className="text-xl font-extrabold text-espresso">
          {mode === "login"
            ? "Masuk untuk Pesan Donat"
            : "Daftar Member tuku.donat"}
        </h1>
        <p className="mt-1 text-xs text-stone-500">
          Kumpulkan Donat Poin, pakai voucher promo, dan pantau pesananmu.
        </p>
      </div>

      {/* Tab Masuk / Daftar */}
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-cream-muted p-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setErrorMsg(null);
          }}
          className={`rounded-xl py-2.5 text-xs font-bold transition ${
            mode === "login"
              ? "bg-espresso text-white shadow-sm"
              : "text-stone-500"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setErrorMsg(null);
          }}
          className={`rounded-xl py-2.5 text-xs font-bold transition ${
            mode === "register"
              ? "bg-espresso text-white shadow-sm"
              : "text-stone-500"
          }`}
        >
          Daftar Akun
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-3xl border border-cream-border bg-white p-5 shadow-card"
      >
        {mode === "register" && (
          <>
            <div>
              <label className="mb-1 block text-xs font-bold text-espresso">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-xl border border-cream-border bg-cream py-2.5 pl-10 pr-3 text-xs text-espresso outline-none focus:border-caramel"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-espresso">
                Nomor WhatsApp
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full rounded-xl border border-cream-border bg-cream py-2.5 pl-10 pr-3 text-xs text-espresso outline-none focus:border-caramel"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-xs font-bold text-espresso">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-cream-border bg-cream py-2.5 pl-10 pr-3 text-xs text-espresso outline-none focus:border-caramel"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-espresso">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-cream-border bg-cream py-2.5 pl-10 pr-3 text-xs text-espresso outline-none focus:border-caramel"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-caramel py-3 text-xs font-extrabold text-white shadow transition hover:bg-caramel-hover disabled:opacity-60"
        >
          {loading
            ? "Memproses..."
            : mode === "login"
            ? "Masuk Sekarang"
            : "Daftar & Lanjut Pesan"}
        </button>

        <div className="relative py-2 text-center text-[11px] text-stone-400">
          <span className="bg-white px-2">atau</span>
          <div className="absolute inset-x-0 top-1/2 -z-10 h-px bg-cream-border" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-cream-border bg-white py-2.5 text-xs font-bold text-espresso transition hover:bg-cream"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cream-muted text-[11px] font-black text-caramel">
            G
          </span>
          Masuk dengan Google (Firebase)
        </button>
      </form>

      {!firebaseReady && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <p className="font-bold">Firebase Belum Dikonfigurasi di .env.local</p>
          <p className="mt-1 text-[11px] leading-relaxed">
            Isi variabel <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code>{" "}
            di <code className="font-mono">.env.local</code> agar login Google &
            Email Firebase aktif. Untuk tes cepat lokal sekarang, kamu bisa pakai
            tombol di bawah:
          </p>
          <button
            type="button"
            onClick={handleDemoLogin}
            className="mt-2.5 w-full rounded-xl bg-espresso py-2 text-xs font-bold text-white"
          >
            Masuk Mode Demo Lokal
          </button>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-cream text-xs font-semibold text-espresso">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
