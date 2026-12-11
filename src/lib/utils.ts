import { CartItem, MemberTier, Order, PaymentStatus, Product } from "@/types";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getGreetingByHour(): string {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

export function getTierInfo(points: number): {
  tier: MemberTier;
  nextTier: MemberTier | null;
  targetPoints: number;
  progressPercent: number;
} {
  if (points >= 500) {
    return {
      tier: "Sultan",
      nextTier: null,
      targetPoints: 500,
      progressPercent: 100,
    };
  }
  if (points >= 150) {
    return {
      tier: "Lumer",
      nextTier: "Sultan",
      targetPoints: 500,
      progressPercent: Math.min(100, Math.round(((points - 150) / 350) * 100)),
    };
  }
  return {
    tier: "Manis",
    nextTier: "Lumer",
    targetPoints: 150,
    progressPercent: Math.min(100, Math.round((points / 150) * 100)),
  };
}

export function formatBundleSummary(
  bundleSelections: Record<string, number> | undefined,
  products: Product[]
): string {
  if (!bundleSelections) return "";
  return Object.entries(bundleSelections)
    .filter(([, count]) => count > 0)
    .map(([productId, count]) => {
      const found = products.find((p) => p.id === productId);
      const label = found ? found.name : productId;
      return `${label} (${count}x)`;
    })
    .join(", ");
}

export function formatCartItemOptions(
  item: CartItem,
  products: Product[] = []
): string {
  const parts: string[] = [];
  if (item.itemKind === "bundle" && item.bundleSelections) {
    const bundleList = formatBundleSummary(item.bundleSelections, products);
    if (bundleList) parts.push(`Isi Paket (3 Donat): ${bundleList}`);
  }
  if (item.selectedVariant) {
    parts.push(`Varian: ${item.selectedVariant.name}`);
  }
  if (item.selectedToppings.length > 0) {
    parts.push(`Topping: ${item.selectedToppings.map((t) => t.name).join(", ")}`);
  }
  if (item.drinkSugar) parts.push(item.drinkSugar);
  if (item.drinkIce) parts.push(item.drinkIce);
  if (item.note) parts.push(`Catatan: ${item.note}`);
  return parts.join(" • ");
}

export function getPaymentStatusLabel(status: PaymentStatus): string {
  switch (status) {
    case "sudah_dibayar":
      return "Sudah Dibayar";
    case "menunggu_verifikasi":
      return "Menunggu Verifikasi";
    case "ditolak":
      return "Ditolak / Perlu Perbaikan";
    default:
      return "Belum Dibayar";
  }
}

export function buildWhatsAppOrderUrl(
  order: Order,
  products: Product[] = []
): string {
  const waNumber =
    order.outlet.whatsappNumber ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    "62882017611306";

  const itemLines = order.items
    .map((item, idx) => {
      const opts = formatCartItemOptions(item, products);
      return `${idx + 1}. *${item.product.name}* x${item.quantity} = ${formatRupiah(
        item.totalPrice
      )}${opts ? `\n   _${opts}_` : ""}`;
    })
    .join("\n");

  const paymentLabel =
    order.paymentMethod === "qris"
      ? "QRIS"
      : order.paymentMethod === "transfer"
      ? "Transfer Bank"
      : "Tunai saat Pengambilan";

  const message = [
    `*PESANAN PRE-ORDER - tuku.donat*`,
    `No. Order: *${order.orderNumber}*`,
    `Outlet: ${order.outlet.name}`,
    `Layanan: ${
      order.orderType === "pickup"
        ? `Pick-up (${order.pickupDate} • ${order.pickupTime})`
        : `Delivery (${order.pickupDate} • ${order.address || "-"})`
    }`,
    `Pemesan: ${order.customerName} (${order.customerPhone})`,
    ``,
    `*Daftar Pesanan:*`,
    itemLines,
    ``,
    `Subtotal: ${formatRupiah(order.subtotal)}`,
    order.deliveryFee > 0 ? `Ongkir: ${formatRupiah(order.deliveryFee)}` : null,
    `*Total Bayar: ${formatRupiah(order.total)}*`,
    `Pembayaran: ${paymentLabel} (${getPaymentStatusLabel(order.paymentStatus)})`,
    ``,
    `Mohon konfirmasi & proses pesanan ini ya kak, terima kasih!`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}
