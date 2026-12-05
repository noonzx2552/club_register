import type { Metadata } from "next";
import { DM_Mono, IBM_Plex_Sans_Thai } from "next/font/google";
import KumoLinkProvider from "@/src/components/KumoLinkProvider";
import "@cloudflare/kumo/styles/standalone";
import "./globals.css";

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-sans-thai",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});

export const metadata: Metadata = {
  title: "ตลาดนัดชุมนุม | โรงเรียนระยองวิทยาคม",
  description:
    "ระบบเช็กอินและลงทะเบียนชุมนุมของโรงเรียนระยองวิทยาคม ใช้ QR Code และ PIN ได้จากมือถือ",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      className={`${ibmPlexSansThai.variable} ${dmMono.variable}`}
      data-mode="light"
      lang="th"
    >
      <body>
        <KumoLinkProvider>
          <div className="shell isolate">
            <a className="skip-link" href="#main-content">
              ข้ามไปยังเนื้อหาหลัก
            </a>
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
        </KumoLinkProvider>
      </body>
    </html>
  );
}
