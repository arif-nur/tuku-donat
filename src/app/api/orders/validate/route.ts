import { NextResponse } from "next/server";
import { BUNDLE_DONUT_COUNT, BUNDLE_PRICE, INITIAL_PRODUCTS } from "@/data/mockData";
import { CartItem, OrderType } from "@/types";

interface ValidateRequestBody {
  customerUid?: string;
  orderType?: OrderType;
  items?: CartItem[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ValidateRequestBody;
    if (!body.customerUid) {
      return NextResponse.json(
        { ok: false, error: "Autentikasi pelanggan wajib." },
        { status: 401 }
      );
    }

    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Keranjang pesanan kosong." },
        { status: 400 }
      );
    }

    let computedSubtotal = 0;

    for (const item of items) {
      const qty = Math.max(1, Math.floor(item.quantity || 1));
      if (item.itemKind === "bundle") {
        const donutCount = Object.values(item.bundleSelections || {}).reduce(
          (sum, count) => sum + count,
          0
        );
        if (donutCount !== BUNDLE_DONUT_COUNT) {
          return NextResponse.json(
            {
              ok: false,
              error: `Setiap Paket Bundling 10K harus berisi tepat ${BUNDLE_DONUT_COUNT} donat.`,
            },
            { status: 400 }
          );
        }
        computedSubtotal += BUNDLE_PRICE * qty;
      } else {
        const catalogProduct = INITIAL_PRODUCTS.find(
          (p) => p.id === item.product?.id
        );
        const basePrice = catalogProduct?.price ?? item.product?.price ?? 0;
        const variantDelta = item.selectedVariant?.priceDelta ?? 0;
        const toppingsPrice = (item.selectedToppings || []).reduce(
          (sum, t) => sum + (t.price || 0),
          0
        );
        computedSubtotal += (basePrice + variantDelta + toppingsPrice) * qty;
      }
    }

    const deliveryFee = body.orderType === "delivery" ? 10000 : 0;
    return NextResponse.json({
      ok: true,
      subtotal: computedSubtotal,
      deliveryFee,
      total: computedSubtotal + deliveryFee,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload pesanan tidak valid." },
      { status: 400 }
    );
  }
}
