import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Club Fair Check-in",
  description: "ระบบลงทะเบียนตลาดนัดชุมนุม",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <div className="shell">
          {children}
          <footer className="site-footer">
            dev by{" "}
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
