"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { configured, supabase } from "@/lib/supabase";

export default function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!configured)
    return (
      <div className="mx-auto max-w-lg p-6">
        <div className="card">
          <h2>Chưa cấu hình Supabase</h2>
          <p>
            Thiếu <code>NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. Tạo file <code>.env.local</code> (xem{" "}
            <code>.env.example</code>) rồi chạy lại.
          </p>
        </div>
      </div>
    );

  if (!ready) return <div className="empty">Đang tải…</div>;
  if (session) return <>{children}</>;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const r =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password: pass })
        : await supabase.auth.signUp({ email, password: pass });
    setBusy(false);
    if (r.error) setMsg(r.error.message);
    else if (mode === "up" && !r.data.session)
      setMsg("Đã tạo tài khoản. Hãy kiểm tra email để xác nhận rồi đăng nhập.");
  }

  return (
    <div className="login-wrap">
      <form onSubmit={submit} className="login-card">
        <div className="logo">💸</div>
        <h2 className="mb-1 text-xl font-bold">Sổ nợ bạn bè</h2>
        <p className="mut mb-5 text-sm">{mode === "in" ? "Đăng nhập để xem sổ của bạn" : "Tạo tài khoản mới"}</p>
        <label className="lbl mb-3">
          Email
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="lbl mb-3">
          Mật khẩu (tối thiểu 6 ký tự)
          <input className="input" type="password" required minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} />
        </label>
        {msg && <p className="debt mb-3 text-sm">{msg}</p>}
        <div className="flex items-center gap-3">
          <button className="btn" disabled={busy}>{mode === "in" ? "Đăng nhập" : "Tạo tài khoản"}</button>
          <button type="button" className="mut underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
            {mode === "in" ? "Chưa có tài khoản?" : "Đã có tài khoản?"}
          </button>
        </div>
      </form>
    </div>
  );
}
