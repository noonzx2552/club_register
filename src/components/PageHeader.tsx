import Link from "next/link";
import { QrCode } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";

type PageHeaderProps = {
  children?: ReactNode;
};

export default function PageHeader({ children }: PageHeaderProps) {
  return (
    <header className="site-header">
      <Link aria-label="Club Fair home" className="brand" href="/">
        <span className="brand-mark">
          <QrCode aria-hidden="true" size={19} />
        </span>
        <span>Club Fair Check-in</span>
      </Link>
      {children ? <nav className="header-links">{children}</nav> : null}
    </header>
  );
}
