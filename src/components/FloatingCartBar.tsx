"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatRupiah } from "@/lib/utils";

export function FloatingCartBar() {
  const pathname = usePathname();
  const cart = useAppStore((s) => s.cart);
  const authUser = useAppStore((s) => s.authUser);

  if (
    cart.length === 0 ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login")
  ) {
    return null;
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const targetHref = authUser ? "/checkout" : "/login?redirect=/checkout";

  return (
    <div className="fixed bottom-[72px] left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 px-4">
      <Link
        href={targetHref}
        className="flex items-center justify-between rounded-2xl bg-espresso px-4 py-3 text-white shadow-floating transition-transform active:scale-[0.99]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-caramel text-white">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-stone-300">
              {totalItems} item di keranjang
            </p>
            <p className="text-sm font-bold">{formatRupiah(totalAmount)}</p>
          </div>
        </div>
        <span className="flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold">
          Lanjut Bayar
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  );
}
