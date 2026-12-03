"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  DownloadSimple,
  MagnifyingGlass,
  Radio,
  UsersThree,
} from "@phosphor-icons/react";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";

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
      ["รหัสนักเรียน", "ชื่อ-นามสกุล", "ห้อง/ชั้นปี", "เวลาเช็กอิน"].map(csvCell).join(","),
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
        <Link href="/booth/live-pin">
          <Radio aria-hidden="true" size={15} weight="duotone" /> Live PIN
        </Link>
        <LogoutButton role="BOOTH_OWNER" redirectTo="/booth/login" />
      </PageHeader>
      <main className="page-content page-main">
        <div
          className="page-heading"
          style={{
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 18,
          }}
        >
          <div>
            <span className="eyebrow">BOOTH DASHBOARD</span>
            <h1>ผู้เข้าร่วมกิจกรรม</h1>
            <p>รายการเช็กอินของซุ้มนี้ อัปเดตอัตโนมัติทุก 15 วินาที</p>
          </div>
          <button className="btn primary" onClick={exportCsv} type="button">
            <DownloadSimple aria-hidden="true" size={16} /> Export CSV
          </button>
        </div>
        {error ? (
          <div className="status" role="alert" style={{ marginBottom: 18 }}>
            {error}
          </div>
        ) : null}
        <section
          className="metric"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 22,
          }}
        >
          <div>
            <span className="metric-label">ลงทะเบียนแล้ว</span>
            <strong className="metric-value" style={{ display: "block" }}>
              {rows.length}
            </strong>
          </div>
          <span className="step-number" style={{ width: 52, height: 52 }}>
            <UsersThree aria-hidden="true" size={22} />
          </span>
        </section>
        <section className="card">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
              marginBottom: 18,
            }}
          >
            <div>
              <h2>รายชื่อผู้ลงทะเบียน</h2>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                แสดง {filteredRows.length} จาก {rows.length} รายการ
              </p>
            </div>
            <label style={{ position: "relative", width: "min(320px, 100%)" }}>
              <MagnifyingGlass
                aria-hidden="true"
                size={16}
                style={{
                  position: "absolute",
                  top: 16,
                  left: 13,
                  color: "#98a2b3",
                }}
              />
              <input
                aria-label="ค้นหาผู้ลงทะเบียน"
                className="input"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ค้นหาชื่อหรือรหัสนักเรียน"
                style={{ paddingLeft: 38 }}
                value={query}
              />
            </label>
          </div>
          {filteredRows.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>รหัสนักเรียน</th>
                    <th>ชื่อ-นามสกุล</th>
                    <th>ห้อง/ชั้นปี</th>
                    <th>เวลาเช็กอิน</th>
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
            <div
              className="muted"
              style={{ padding: "25px 4px", fontSize: 13 }}
            >
              {rows.length ? "ไม่พบรายชื่อที่ตรงกับคำค้น" : "ยังไม่มีผู้ลงทะเบียน"}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
