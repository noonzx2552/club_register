import Link from "next/link";
import type { ReactNode } from "react";
import Image from "next/image";

type PageHeaderProps = {
  children?: ReactNode;
};

export default function PageHeader({ children }: PageHeaderProps) {
  return (
    <header className="site-header">
      <Link aria-label="Club Fair home" className="brand" href="/">
        <Image
          alt="ตราสัญลักษณ์โรงเรียนระยองวิทยาคม"
          className="brand-logo"
          height={36}
          priority
          src="/school-logo.png"
          width={36}
        />
        <span className="brand-text">
          <span>ตลาดนัดชุมนุม</span>
          <small>โรงเรียนระยองวิทยาคม</small>
        </span>
      </Link>
      {children ? <nav className="header-links">{children}</nav> : null}
    </header>
  );
}
