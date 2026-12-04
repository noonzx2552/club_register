"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeft as PreviousIcon,
  ArrowRight,
  ClockCounterClockwise,
} from "@phosphor-icons/react";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";

type AuditEntry = {
  _id: string;
  actorRole: string;
  actorUsername: string;
  action: string;
  targetType: string;
  targetLabel?: string;
  ipAddress?: string;
  browser?: string;
  device?: string;
  summary: string;
  createdAt: string;
};

type AuditResponse = {
  logs: AuditEntry[];
  page: number;
  total: number;
  totalPages: number;
};

const actionLabels: Record<string, string> = {
  "admin.login.succeeded": "เข้าสู่ระบบผู้ดูแลสำเร็จ",
  "admin.created": "เพิ่มผู้ดูแล",
  "booth.created": "สร้างซุ้ม",
  "booth.login.succeeded": "เจ้าของซุ้มเข้าสู่ระบบ",
  "booth.pin.rotated": "สุ่ม PIN ใหม่",
  "student.created": "สร้างบัญชีนักเรียน",
  "student.login.succeeded": "นักเรียนเข้าสู่ระบบ",
  "checkin.created": "เช็กอิน",
  "registrations.exported": "ส่งออก CSV",
};

export default function AdminLogsPage() {
  const [data, setData] = useState<AuditResponse | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    fetch(`/api/admin/logs?page=${page}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("ไม่สามารถโหลดประวัติระบบได้");
        return (await response.json()) as AuditResponse;
      })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((cause: Error) => {
        if (active) setError(cause.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  return (
    <>
      <PageHeader>
        <Link href="/admin/dashboard">
          <ArrowLeft aria-hidden="true" size={15} /> ภาพรวม
        </Link>
        <Link href="/admin/users">ผู้ดูแลระบบ</Link>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main">
        <div className="page-heading">
          <span className="eyebrow">AUDIT TRAIL</span>
          <h1>ประวัติระบบ</h1>
          <p>บันทึกกิจกรรมสำคัญที่จัดเก็บไว้ใน MongoDB</p>
        </div>
        {error ? (
          <div className="status" role="alert" style={{ marginBottom: 18 }}>
            {error}
          </div>
        ) : null}
        <section className="card">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div>
              <h2>กิจกรรมล่าสุด</h2>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                {data ? `${data.total} รายการ · ใหม่สุดก่อน` : "กำลังโหลด..."}
              </p>
            </div>
            <span className="step-number">
              <ClockCounterClockwise aria-hidden="true" size={18} />
            </span>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>เวลา</th>
                  <th>ผู้กระทำ</th>
                  <th>กิจกรรม</th>
                  <th>อุปกรณ์ / IP</th>
                  <th>รายการ</th>
                </tr>
              </thead>
              <tbody>
                {data?.logs.map((entry) => (
                  <tr key={entry._id}>
                    <td>
                      {new Intl.DateTimeFormat("th-TH", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(entry.createdAt))}
                    </td>
                    <td>
                      {entry.actorUsername || "—"}
                      <span className="muted" style={{ display: "block" }}>
                        {entry.actorRole}
                      </span>
                    </td>
                    <td>
                      {actionLabels[entry.action] || entry.action}
                      <span className="muted" style={{ display: "block" }}>
                        {entry.summary}
                      </span>
                    </td>
                    <td>
                      {entry.browser || "ไม่ระบุ"}
                      <span className="muted audit-context">
                        {entry.device || "ไม่ระบุ"} ·{" "}
                        {entry.ipAddress || "ไม่ระบุ IP"}
                      </span>
                    </td>
                    <td>{entry.targetLabel || entry.targetType}</td>
                  </tr>
                ))}
                {!busy && data?.logs.length === 0 ? (
                  <tr>
                    <td className="muted" colSpan={5}>
                      ยังไม่มีประวัติกิจกรรม
                    </td>
                  </tr>
                ) : null}
                {busy && !data ? (
                  <tr>
                    <td className="muted" colSpan={5}>
                      กำลังโหลดประวัติ...
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {data && data.totalPages > 1 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                marginTop: 20,
              }}
            >
              <button
                aria-label="หน้าก่อนหน้า"
                className="btn secondary"
                disabled={busy || page <= 1}
                onClick={() => setPage((current) => current - 1)}
                type="button"
              >
                <PreviousIcon aria-hidden="true" size={16} />
              </button>
              <span className="muted" style={{ fontSize: 13 }}>
                หน้า {data.page} / {data.totalPages}
              </span>
              <button
                aria-label="หน้าถัดไป"
                className="btn secondary"
                disabled={busy || page >= data.totalPages}
                onClick={() => setPage((current) => current + 1)}
                type="button"
              >
                <ArrowRight aria-hidden="true" size={16} />
              </button>
            </div>
          ) : null}
        </section>
      </main>
    </>
  );
}
