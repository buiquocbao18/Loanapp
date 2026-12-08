import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const configured = Boolean(url && key);

// Nếu chưa cấu hình, dùng giá trị giả để build không lỗi; giao diện sẽ báo thiếu cấu hình.
export const supabase = createClient(
  url || "http://localhost:54321",
  key || "missing-key",
);
