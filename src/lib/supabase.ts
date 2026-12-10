import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Order, OrderStatus, Product } from "@/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return cachedClient;
}

export async function syncOrderToSupabase(order: Order): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client.from("orders").insert({
      id: order.id,
      order_number: order.orderNumber,
      customer_uid: order.customerUid ?? null,
      outlet_id: order.outlet.id,
      outlet_name: order.outlet.name,
      order_type: order.orderType,
      pickup_time: order.pickupTime,
      customer_name: order.customerName,
      customer_phone: order.customerPhone,
      address: order.address ?? null,
      payment_method: order.paymentMethod,
      payment_status: order.paymentStatus ?? "belum_dibayar",
      items: order.items,
      subtotal: order.subtotal,
      delivery_fee: order.deliveryFee,
      discount: order.discount,
      voucher_code: order.voucherCode ?? null,
      total: order.total,
      points_earned: order.pointsEarned,
      status: order.status,
      created_at: order.createdAt,
    });
  } catch (err) {
    console.warn("Gagal sinkronisasi order ke Supabase (pakai mode lokal):", err);
  }
}

export async function updateOrderStatusInSupabase(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client.from("orders").update({ status }).eq("id", orderId);
  } catch (err) {
    console.warn("Gagal update status order di Supabase:", err);
  }
}

export async function syncProductStockToSupabase(
  product: Pick<Product, "id" | "stock" | "isAvailable">
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client
      .from("products")
      .update({
        stock: product.stock,
        is_available: product.isAvailable,
      })
      .eq("id", product.id);
  } catch (err) {
    console.warn("Gagal update stok produk di Supabase:", err);
  }
}
