"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";

/** Email người đang đăng nhập (rỗng khi chưa tải xong). */
export function useUserEmail() {
  const [email, setEmail] = useState("");
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);
  return email;
}
