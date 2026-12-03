"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Buildings,
  ChartBar,
  DownloadSimple,
  Storefront,
} from "@phosphor-icons/react";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";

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
        <Link href="/admin/students">บัญชีนักเรียน</Link>
        <Link href="/admin/booths">จัดการซุ้ม</Link>
        <Link href="/admin/users">ผู้ดูแลระบบ</Link>
        <Link href="/admin/logs">ประวัติระบบ</Link>
        <a href="/api/admin/export">ส่งออก CSV</a>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main">
        <div className="page-heading">
          <span className="eyebrow">ADMIN CONSOLE</span>
          <h1>ภาพรวมตลาดนัดชุมนุม</h1>
          <p>ติดตามการลงทะเบียนและสถานะของแต่ละซุ้มได้จากหน้าเดียว</p>
        </div>
        {error ? (
          <div className="status" role="alert">
            {error}
          </div>
        ) : null}
        <section
          aria-label="สถิติภาพรวม"
          className="grid three"
          style={{ marginBottom: 24 }}
        >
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              marginBottom: 20,
            }}
          >
            <div>
              <h2>ซุ้มยอดนิยม</h2>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                เรียงตามจำนวนผู้เช็กอินสูงสุด
              </p>
            </div>
            <a className="btn secondary" href="/api/admin/export">
              <DownloadSimple aria-hidden="true" size={16} /> Export CSV
            </a>
          </div>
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
            <div
              className="muted"
              style={{ padding: "22px 4px", fontSize: 13 }}
            >
              {summary ? "ยังไม่มีข้อมูลการลงทะเบียน" : "กำลังโหลดข้อมูล..."}
            </div>
          )}
          <Link
            className="btn primary"
            href="/admin/booths"
            style={{ marginTop: 20 }}
          >
            ไปหน้าจัดการซุ้ม
          </Link>
        </section>
      </main>
    </>
  );
}
