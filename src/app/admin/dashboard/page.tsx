"use client";

import { LinkButton } from "@cloudflare/kumo/components/button";
import { useEffect, useState } from "react";
import {
  Buildings,
  ChartBar,
  DownloadSimple,
  Storefront,
} from "@phosphor-icons/react";
import EmptyState from "@/src/components/EmptyState";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";
import SectionHeader from "@/src/components/SectionHeader";

type Summary = {
  totalBooths: number;
  activeBooths: number;
  totalRegistrations: number;
  popularBooths: Array<{ name: string; count: number }>;
};

export default function AdminDashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/dashboard")
      .then(async (response) => {
        if (!response.ok) throw new Error("ไม่สามารถโหลดข้อมูลได้ กรุณาเข้าสู่ระบบใหม่");
        return response.json();
      })
      .then((data: Summary) => {
        if (active) setSummary(data);
      })
      .catch((cause: Error) => {
        if (active) setError(cause.message);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader>
        <LinkButton href="/admin/students" size="sm" variant="ghost">
          บัญชีนักเรียน
        </LinkButton>
        <LinkButton href="/admin/booths" size="sm" variant="ghost">
          จัดการซุ้ม
        </LinkButton>
        <LinkButton href="/admin/users" size="sm" variant="ghost">
          ผู้ดูแลระบบ
        </LinkButton>
        <LinkButton href="/admin/logs" size="sm" variant="ghost">
          ประวัติระบบ
        </LinkButton>
        <LinkButton href="/api/admin/export" size="sm" variant="ghost">
          ส่งออก CSV
        </LinkButton>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">ภาพรวมผู้ดูแลงาน</span>
          <h1>ภาพรวมตลาดนัดชุมนุม</h1>
          <p>ติดตามการลงทะเบียนและสถานะของแต่ละซุ้มได้จากหน้าเดียว</p>
        </div>
        {error ? (
          <div className="status page-status" role="alert">
            {error}
          </div>
        ) : null}
        <section aria-label="สถิติภาพรวม" className="grid three metrics-grid">
          <div className="metric">
            <span className="metric-label">
              <Buildings aria-hidden="true" size={15} /> ซุ้มทั้งหมด
            </span>
            <strong className="metric-value">
              {summary?.totalBooths ?? "—"}
            </strong>
          </div>
          <div className="metric">
            <span className="metric-label">
              <Storefront aria-hidden="true" size={15} /> ซุ้มที่เปิดใช้งาน
            </span>
            <strong className="metric-value">
              {summary?.activeBooths ?? "—"}
            </strong>
          </div>
          <div className="metric">
            <span className="metric-label">
              <ChartBar aria-hidden="true" size={15} /> ผู้ลงทะเบียนรวม
            </span>
            <strong className="metric-value">
              {summary?.totalRegistrations ?? "—"}
            </strong>
          </div>
        </section>
        <section className="card">
          <SectionHeader
            action={
              <LinkButton
                href="/api/admin/export"
                size="base"
                variant="outline"
              >
                <DownloadSimple aria-hidden="true" size={16} /> Export CSV
              </LinkButton>
            }
            description="เรียงตามจำนวนผู้ลงทะเบียนสูงสุด"
            title="ซุ้มยอดนิยม"
          />
          {summary?.popularBooths.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>อันดับ</th>
                    <th>ชื่อซุ้ม</th>
                    <th>ผู้ลงทะเบียน</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.popularBooths.map((booth, index) => (
                    <tr key={booth.name}>
                      <td>#{index + 1}</td>
                      <td>{booth.name}</td>
                      <td>{booth.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState>
              {summary ? "ยังไม่มีข้อมูลการลงทะเบียน" : "กำลังโหลดข้อมูล..."}
            </EmptyState>
          )}
          <LinkButton
            className="card-action"
            href="/admin/booths"
            size="lg"
            variant="primary"
          >
            ไปหน้าจัดการซุ้ม
          </LinkButton>
        </section>
      </main>
    </>
  );
}
