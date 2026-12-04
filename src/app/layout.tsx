import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ตลาดนัดชุมนุม | โรงเรียนระยองวิทยาคม",
  description:
    "ระบบเช็กอินและลงทะเบียนชุมนุมของโรงเรียนระยองวิทยาคม ใช้ QR Code และ PIN ได้จากมือถือ",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <div className="shell">
          {children}
          <footer className="site-footer">
            ตลาดนัดชุมนุม · โรงเรียนระยองวิทยาคม · dev by{" "}
            <a
              href="https://thammasorn.dev"
              target="_blank"
              rel="noopener noreferrer"
            >
              thammasorn.dev
            </a>
          </footer>
        </div>
      </body>
    </html>
  );
}
