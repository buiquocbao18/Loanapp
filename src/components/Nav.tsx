"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { useData } from "@/lib/data";
import { useUserEmail } from "@/lib/useUser";

const Svg = ({ children }: { children: ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const ICONS: Record<string, ReactNode> = {
  "/": <Svg><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></Svg>,
  "/sessions": <Svg><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></Svg>,
  "/payments": <Svg><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18M7 15h3" /></Svg>,
  "/people": <Svg><path d="M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" /><circle cx="9.5" cy="8" r="3.5" /><path d="M21 20v-1a4 4 0 0 0-3-3.9M15.5 4.2a3.5 3.5 0 0 1 0 7.6" /></Svg>,
  "/import": <Svg><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14" /></Svg>,
  logout: <Svg><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></Svg>,
};

export const TABS = [
  ["/", "Tổng quan"],
  ["/sessions", "Các buổi"],
  ["/payments", "Thanh toán"],
  ["/people", "Bạn bè"],
  ["/import", "Nhập dữ liệu cũ"],
] as const;

const isOn = (path: string, href: string) =>
  href === "/" ? path === "/" || path.startsWith("/person") : path.startsWith(href);

export function TopBar() {
  const path = usePathname();
  const { error } = useData();
  const email = useUserEmail();
  return (
    <header className="no-print">
      <div className="topbar">
        <div className="brand"><i>💸</i> Sổ nợ</div>
        <div className="flex flex-1 justify-center">
          <nav className="navpill">
            {TABS.map(([href, label]) => (
              <Link key={href} href={href} className={`pill ${isOn(path, href) ? "on" : ""}`}>{label}</Link>
            ))}
          </nav>
        </div>
        <span className="me" title={email}>{email[0] ?? "?"}</span>
        <button className="iconbtn" title="Đăng xuất" onClick={() => supabase.auth.signOut()}>{ICONS.logout}</button>
      </div>
      {error && (
        <div className="card mt-3" style={{ color: "var(--debt)", padding: 14 }}>
          Lỗi tải dữ liệu: {error} (đã chạy file schema.sql chưa?)
        </div>
      )}
    </header>
  );
}

const SHORT: Record<string, string> = {
  "/": "Tổng quan",
  "/sessions": "Buổi",
  "/payments": "Thanh toán",
  "/people": "Bạn bè",
  "/import": "Nhập",
};

/** Thanh tab cố định ở đáy màn hình, chỉ hiện trên điện thoại/máy tính bảng. */
export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottomnav no-print">
      {TABS.map(([href]) => (
        <Link key={href} href={href} className={isOn(path, href) ? "on" : ""}>
          {ICONS[href]}
          <span>{SHORT[href]}</span>
        </Link>
      ))}
    </nav>
  );
}

export function SideBar() {
  const path = usePathname();
  return (
    <aside className="side no-print">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} title={label} className={isOn(path, href) ? "on" : ""}>{ICONS[href]}</Link>
      ))}
      <hr />
      <button title="Đăng xuất" onClick={() => supabase.auth.signOut()}>{ICONS.logout}</button>
    </aside>
  );
}
