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
  area: LogArea;
  total: number;
  totalPages: number;
};

type LogArea = "all" | "admin" | "booth" | "student" | "registration";
type LogSort = "newest" | "oldest";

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
  const [area, setArea] = useState<LogArea>("all");
  const [sort, setSort] = useState<LogSort>("newest");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    fetch(`/api/admin/logs?page=${page}&area=${area}&sort=${sort}`)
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
  }, [page, area, sort]);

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
            description={data ? `${data.total} รายการ` : "กำลังโหลด..."}
            icon={<ClockCounterClockwise aria-hidden="true" size={18} />}
            title="กิจกรรมล่าสุด"
          />

          <div className="audit-toolbar">
            <div className="audit-filter">
              <label htmlFor="audit-area">แสดงกิจกรรมจาก</label>
              <select
                className="select"
                id="audit-area"
                onChange={(event) => {
                  setArea(event.target.value as LogArea);
                  setPage(1);
                }}
                value={area}
              >
                <option value="all">ทุกส่วน</option>
                <option value="admin">ผู้ดูแลระบบ</option>
                <option value="booth">เจ้าของซุ้ม</option>
                <option value="student">นักเรียน</option>
                <option value="registration">การลงทะเบียนและส่งออก</option>
              </select>
            </div>
            <div className="audit-filter">
              <span>เรียงตามเวลา</span>
              <div
                aria-label="เรียงตามเวลา"
                className="audit-sort-options"
                role="group"
              >
                <button
                  aria-pressed={sort === "newest"}
                  className={sort === "newest" ? "active" : ""}
                  onClick={() => {
                    setSort("newest");
                    setPage(1);
                  }}
                  type="button"
                >
                  ใหม่สุดก่อน
                </button>
                <button
                  aria-pressed={sort === "oldest"}
                  className={sort === "oldest" ? "active" : ""}
                  onClick={() => {
                    setSort("oldest");
                    setPage(1);
                  }}
                  type="button"
                >
                  เก่าสุดก่อน
                </button>
              </div>
            </div>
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
