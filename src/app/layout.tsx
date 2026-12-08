import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import AuthGate from "@/components/AuthGate";
import { DataProvider } from "@/lib/data";
import { BottomNav, SideBar, TopBar } from "@/components/Nav";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#e9eaee",
};

const font = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700"],
  subsets: ["vietnamese", "latin"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  title: "Sổ nợ",
  description: "Quản lý nợ bạn bè",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={font.variable}>
      <body>
        <AuthGate>
          <DataProvider>
            <div className="app-shell mx-auto max-w-[1440px] p-3 md:p-5">
              <TopBar />
              <div className="mt-4 flex gap-4">
                <SideBar />
                <main className="min-w-0 flex-1">{children}</main>
              </div>
              <BottomNav />
            </div>
          </DataProvider>
        </AuthGate>
      </body>
    </html>
  );
}
