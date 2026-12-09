"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UtensilsCrossed, ReceiptText, User } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/orders", label: "Pesanan", icon: ReceiptText },
  { href: "/account", label: "Akun", icon: User },
];

export function BottomNavigation() {
  const pathname = usePathname();
  const orders = useAppStore((s) => s.orders);
  const activeOrdersCount = orders.filter((o) => o.status !== "selesai").length;

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/login")
  ) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-cream-border bg-white/95 backdrop-blur-md">
      <div className="grid grid-cols-4 px-2 py-1.5">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          const isOrders = item.href === "/orders";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? "text-espresso font-semibold"
                  : "text-stone-400 hover:text-espresso-light"
              }`}
            >
              <div className="relative">
                <Icon
                  className={`h-5 w-5 transition-transform ${
                    isActive ? "scale-110 stroke-[2.4]" : "stroke-[1.9]"
                  }`}
                />
                {isOrders && activeOrdersCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-caramel px-1 text-[10px] font-bold text-white">
                    {activeOrdersCount}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
              {isActive && (
                <span className="h-1 w-4 rounded-full bg-caramel" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
