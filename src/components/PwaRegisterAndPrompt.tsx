"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaRegisterAndPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showAndroidBanner, setShowAndroidBanner] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((registration) => {
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
          }

          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setWaitingWorker(newWorker);
              }
            });
          });

          void registration.update();
        })
        .catch((err) => console.warn("SW registration skipped:", err));

      let refreshing = false;
      const onControllerChange = () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        onControllerChange
      );
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    if (isStandalone) return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowAndroidBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const dismissedIos = localStorage.getItem("tuku-ios-pwa-dismissed");
    if (isIos && !dismissedIos) {
      const timer = setTimeout(() => setShowIosGuide(true), 2500);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowAndroidBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleApplyUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  };

  if (waitingWorker) {
    return (
      <div className="fixed left-1/2 top-3 z-50 w-[calc(100%-24px)] max-w-[406px] -translate-x-1/2 rounded-2xl border border-caramel/40 bg-espresso p-3 text-white shadow-floating">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold">Versi baru tuku.donat tersedia</p>
            <p className="text-[11px] text-stone-300">
              Muat ulang agar tampilan & menu terbaru langsung aktif.
            </p>
          </div>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-caramel px-3 py-1.5 text-xs font-bold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  if (showAndroidBanner) {
    return (
      <div className="fixed left-1/2 top-3 z-50 w-[calc(100%-24px)] max-w-[406px] -translate-x-1/2 rounded-2xl border border-caramel/30 bg-espresso p-3 text-white shadow-floating">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-caramel text-sm font-black">
              TD
            </div>
            <div>
              <p className="text-xs font-bold">Install Aplikasi tuku.donat</p>
              <p className="text-[11px] text-stone-300">
                Pesan donat lebih cepat tanpa buka browser
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1 rounded-xl bg-caramel px-3 py-1.5 text-xs font-bold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              Install
            </button>
            <button
              onClick={() => setShowAndroidBanner(false)}
              className="rounded-lg p-1 text-stone-300 hover:text-white"
              aria-label="Tutup banner install"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showIosGuide) {
    return (
      <div className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-24px)] max-w-[406px] -translate-x-1/2 rounded-2xl border border-cream-border bg-white p-3.5 shadow-floating">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <p className="text-xs font-bold text-espresso">
              Install tuku.donat di iPhone
            </p>
            <p className="flex items-center gap-1 text-[11px] text-stone-600">
              Ketuk ikon <Share className="inline h-3.5 w-3.5 text-caramel" />{" "}
              lalu pilih <strong>Add to Home Screen</strong>.
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.setItem("tuku-ios-pwa-dismissed", "1");
              setShowIosGuide(false);
            }}
            className="rounded-lg p-1 text-stone-400"
            aria-label="Tutup panduan iOS"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
