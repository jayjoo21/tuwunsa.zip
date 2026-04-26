import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "투운사.zip — 투자자산운용사 시험 대비",
  description: "투자자산운용사 시험 대비 퀴즈 앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <a href="/" className="text-xl font-bold tracking-tight text-slate-900">
              투운사<span className="text-blue-600">.zip</span>
            </a>
            <nav className="flex gap-6 text-sm text-slate-600">
              <a href="/" className="hover:text-slate-900 transition-colors">홈</a>
              <a href="/admin" className="hover:text-slate-900 transition-colors">관리자</a>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400">
          투운사.zip — 투자자산운용사 시험 대비 퀴즈
        </footer>
      </body>
    </html>
  );
}
