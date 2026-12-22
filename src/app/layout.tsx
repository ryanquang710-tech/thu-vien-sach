import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TopBanner from "@/components/TopBanner";
import "./globals.css";

// Font hỗ trợ đầy đủ dấu tiếng Việt
const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Thư Viện Sách",
  description: "Website thư viện sách",
};

// Layout gốc: bọc MỌI trang — Header và Footer đặt ở đây nên trang nào cũng có
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: bỏ qua thuộc tính lạ do tiện ích trình duyệt chèn vào thẻ <html>
    // (chỉ áp dụng cho chính thẻ <html>, lỗi thật ở chỗ khác vẫn được báo)
    <html lang="vi" className={`${beVietnam.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <TopBanner />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
