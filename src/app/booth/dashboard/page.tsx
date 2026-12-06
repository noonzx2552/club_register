"use client";

import { Button, LinkButton } from "@cloudflare/kumo/components/button";
import { useEffect, useMemo, useState } from "react";
import {
  DownloadSimple,
  MagnifyingGlass,
  UsersThree,
} from "@phosphor-icons/react";
import EmptyState from "@/src/components/EmptyState";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";
import SectionHeader from "@/src/components/SectionHeader";

type Registration = {
  _id: string;
  studentId: string;
  fullName: string;
  classroom: string;
  checkedInAt: string;
};

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export default function BoothDashboard() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const response = await fetch("/api/booth/registrations");
    if (!response.ok)
      throw new Error("ไม่สามารถโหลดข้อมูลได้ กรุณาเข้าสู่ระบบเจ้าของซุ้ม");
    setRows(await response.json());
    setError("");
  };

  useEffect(() => {
    load().catch((cause: Error) => setError(cause.message));
    const interval = window.setInterval(() => {
      load().catch((cause: Error) => setError(cause.message));
    }, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const filteredRows = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) =>
      [row.studentId, row.fullName, row.classroom].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  }, [query, rows]);

  function exportCsv() {
    const content = [
      ["รหัสนักเรียน", "ชื่อ-นามสกุล", "ห้อง/ชั้นปี", "เวลาลงทะเบียน"]
        .map(csvCell)
        .join(","),
      ...filteredRows.map((row) =>
        [
          row.studentId,
          row.fullName,
          row.classroom,
          new Date(row.checkedInAt).toLocaleString("th-TH"),
        ]
          .map(csvCell)
          .join(","),
      ),
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "booth-registrations.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader>
        <LinkButton href="/booth/live-pin" size="sm" variant="ghost">
          Live PIN
        </LinkButton>
        <LogoutButton role="BOOTH_OWNER" redirectTo="/booth/login" />
      </PageHeader>
      <main className="page-content page-main" id="main-content">
        <div className="page-heading page-heading-with-action">
          <div>
            <span className="eyebrow">ภาพรวมเจ้าของชุมนุม</span>
            <h1>ผู้เข้าร่วมกิจกรรม</h1>
            <p>รายการลงทะเบียนของซุ้มนี้ อัปเดตอัตโนมัติทุก 15 วินาที</p>
          </div>
          <Button
            icon={DownloadSimple}
            onClick={exportCsv}
            size="base"
            type="button"
            variant="outline"
          >
            Export CSV
          </Button>
        </div>
        {error ? (
          <div className="status page-status" role="alert">
            {error}
          </div>
        ) : null}
        <section className="metric booth-summary">
          <div>
            <span className="metric-label">ลงทะเบียนแล้ว</span>
            <strong className="metric-value metric-value-block">
              {rows.length}
            </strong>
          </div>
          <span className="step-number metric-icon">
            <UsersThree aria-hidden="true" size={22} />
          </span>
        </section>
        <section className="card">
          <SectionHeader
            description={`แสดง ${filteredRows.length} จาก ${rows.length} รายการ`}
            title="รายชื่อผู้ลงทะเบียน"
          />
          <label className="search-field">
            <MagnifyingGlass
              aria-hidden="true"
              className="search-icon"
              size={16}
            />
            <input
              aria-label="ค้นหาผู้ลงทะเบียน"
              className="input"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ค้นหาชื่อหรือรหัสนักเรียน"
              value={query}
            />
          </label>
          {filteredRows.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>รหัสนักเรียน</th>
                    <th>ชื่อ-นามสกุล</th>
                    <th>ห้อง/ชั้นปี</th>
                    <th>เวลาลงทะเบียน</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={row._id}>
                      <td>{row.studentId}</td>
                      <td>{row.fullName}</td>
                      <td>{row.classroom}</td>
                      <td>
                        {new Date(row.checkedInAt).toLocaleString("th-TH")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState>
              {rows.length ? "ไม่พบรายชื่อที่ตรงกับคำค้น" : "ยังไม่มีผู้ลงทะเบียน"}
            </EmptyState>
          )}
        </section>
      </main>
    </>
  );
}
