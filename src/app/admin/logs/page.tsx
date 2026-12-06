"use client";

import { useEffect, useState } from "react";
import { Button, LinkButton } from "@cloudflare/kumo/components/button";
import {
  ArrowLeft as PreviousIcon,
  ArrowRight,
  ClockCounterClockwise,
} from "@phosphor-icons/react";
import EmptyState from "@/src/components/EmptyState";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";
import SectionHeader from "@/src/components/SectionHeader";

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
  "checkin.created": "ลงทะเบียน",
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
        <LinkButton href="/admin/dashboard" size="sm" variant="ghost">
          ภาพรวม
        </LinkButton>
        <LinkButton href="/admin/users" size="sm" variant="ghost">
          ผู้ดูแลระบบ
        </LinkButton>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">ประวัติการใช้งานระบบ</span>
          <h1>ประวัติระบบ</h1>
          <p>บันทึกกิจกรรมสำคัญที่จัดเก็บไว้ใน MongoDB</p>
        </div>
        {error ? (
          <div className="status page-status" role="alert">
            {error}
          </div>
        ) : null}
        <section className="card">
          <SectionHeader
            description={
              data ? `${data.total} รายการ · ใหม่สุดก่อน` : "กำลังโหลด..."
            }
            icon={<ClockCounterClockwise aria-hidden="true" size={18} />}
            title="กิจกรรมล่าสุด"
          />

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
                    <td colSpan={5}>
                      <EmptyState>ยังไม่มีประวัติกิจกรรม</EmptyState>
                    </td>
                  </tr>
                ) : null}
                {busy && !data ? (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState>กำลังโหลดประวัติ...</EmptyState>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {data && data.totalPages > 1 ? (
            <div className="pagination">
              <Button
                aria-label="หน้าก่อนหน้า"
                disabled={busy || page <= 1}
                icon={PreviousIcon}
                onClick={() => setPage((current) => current - 1)}
                shape="square"
                size="sm"
                type="button"
                variant="outline"
              />
              <span className="muted pagination-label">
                หน้า {data.page} / {data.totalPages}
              </span>
              <Button
                aria-label="หน้าถัดไป"
                disabled={busy || page >= data.totalPages}
                icon={ArrowRight}
                onClick={() => setPage((current) => current + 1)}
                shape="square"
                size="sm"
                type="button"
                variant="outline"
              />
            </div>
          ) : null}
        </section>
      </main>
    </>
  );
}
