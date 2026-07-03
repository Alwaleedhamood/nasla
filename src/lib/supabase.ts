import { createClient, SupabaseClient } from "@supabase/supabase-js";

// عميل Supabase للسيرفر فقط (يستخدم مفتاح service_role) — لا يُستورد في كود العميل.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let client: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase غير مُهيّأ: تأكد من NEXT_PUBLIC_SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY في .env.local"
    );
  }
  if (!client) {
    client = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export const UPLOADS_BUCKET = "uploads";
export const APP_STATE_TABLE = "app_state";
export const APP_STATE_ID = 1;
