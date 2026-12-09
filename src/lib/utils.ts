import { CartItem, MemberTier, Order } from "@/types";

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

export function formatFlavorSummary(selectedFlavors?: Record<string, number>): string {
  if (!selectedFlavors) return "";
  return Object.entries(selectedFlavors)
    .filter(([, count]) => count > 0)
    .map(([flavor, count]) => `${flavor} (${count}x)`)
    .join(", ");
}

export function formatCartItemOptions(item: CartItem): string {
  const parts: string[] = [];
  if (item.selectedVariant) {
    parts.push(`Varian: ${item.selectedVariant.name}`);
  }
  const flavors = formatFlavorSummary(item.selectedFlavors);
  if (flavors) parts.push(`Isi Box: ${flavors}`);
  if (item.selectedToppings.length > 0) {
    parts.push(`Topping: ${item.selectedToppings.map((t) => t.name).join(", ")}`);
  }
  if (item.drinkSugar) parts.push(item.drinkSugar);
  if (item.drinkIce) parts.push(item.drinkIce);
  if (item.note) parts.push(`Catatan: ${item.note}`);
  return parts.join(" • ");
}

export function buildWhatsAppOrderUrl(order: Order): string {
  const waNumber =
    order.outlet.whatsappNumber ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    "62882017611306";

  const itemLines = order.items
    .map((item, idx) => {
      const opts = formatCartItemOptions(item);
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
      : "Bayar di Kasir";

  const message = [
    `*PESANAN BARU - tuku.donat*`,
    `No. Order: *${order.orderNumber}*`,
    `Outlet: ${order.outlet.name}`,
    `Layanan: ${
      order.orderType === "pickup"
        ? `Pick-up (${order.pickupTime})`
        : `Delivery (${order.address || "-"})`
    }`,
    `Pemesan: ${order.customerName} (${order.customerPhone})`,
    ``,
    `*Daftar Pesanan:*`,
    itemLines,
    ``,
    `Subtotal: ${formatRupiah(order.subtotal)}`,
    order.deliveryFee > 0 ? `Ongkir: ${formatRupiah(order.deliveryFee)}` : null,
    order.discount > 0
      ? `Diskon (${order.voucherCode}): -${formatRupiah(order.discount)}`
      : null,
    `*Total Bayar: ${formatRupiah(order.total)}*`,
    `Pembayaran: ${paymentLabel}`,
    ``,
    `Mohon segera diproses ya kak, terima kasih!`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}
