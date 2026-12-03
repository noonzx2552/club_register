"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Key, Plus, ShieldCheck } from "@phosphor-icons/react";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";

type AdminAccount = {
  _id: string;
  username: string;
  role: string;
  isActive: boolean;
  createdAt?: string;
};

const initialForm = { username: "", password: "", confirmPassword: "" };

export default function AdminUsersPage() {
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadAdmins() {
    const response = await fetch("/api/admin/users");
    if (!response.ok) throw new Error("ไม่สามารถโหลดบัญชีผู้ดูแลได้");
    setAdmins(await response.json());
  }

  useEffect(() => {
    loadAdmins().catch((cause: Error) => setError(cause.message));
  }, []);

  async function createAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.confirmPassword) {
      setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          password: form.password,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "สร้างบัญชีผู้ดูแลไม่สำเร็จ");
        return;
      }

      setForm(initialForm);
      setSuccess(`เพิ่มผู้ดูแล ${result.username} เรียบร้อยแล้ว`);
      await loadAdmins();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "เชื่อมต่อระบบไม่ได้");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader>
        <Link href="/admin/dashboard">
          <ArrowLeft aria-hidden="true" size={15} /> ภาพรวม
        </Link>
        <Link href="/admin/logs">ประวัติระบบ</Link>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main">
        <div className="page-heading">
          <span className="eyebrow">ADMIN ACCESS</span>
          <h1>ผู้ดูแลระบบ</h1>
          <p>เพิ่มบัญชีผู้ดูแลสำหรับจัดการระบบ โดยรหัสผ่านจะถูกจัดเก็บเป็น hash</p>
        </div>
        {error ? (
          <div className="status" role="alert" style={{ marginBottom: 18 }}>
            {error}
          </div>
        ) : null}
        {success ? (
          <div
            className="status success"
            role="status"
            style={{ marginBottom: 18 }}
          >
            {success}
          </div>
        ) : null}

        <div className="grid two" style={{ alignItems: "start" }}>
          <section className="card">
            <span className="tag">
              <Plus aria-hidden="true" size={13} /> เพิ่มผู้ดูแล
            </span>
            <h2 style={{ marginTop: 16 }}>สร้างบัญชีผู้ดูแล</h2>
            <p className="muted" style={{ margin: "0 0 20px", fontSize: 13 }}>
              ใช้ชื่อผู้ใช้ 3–32 ตัว และรหัสผ่านอย่างน้อย 12 ตัวอักษร
            </p>
            <form className="stack" onSubmit={createAdmin}>
              <label className="field">
                ชื่อผู้ใช้
                <input
                  autoCapitalize="none"
                  autoComplete="username"
                  className="input"
                  maxLength={32}
                  minLength={3}
                  onChange={(event) =>
                    setForm({ ...form, username: event.target.value })
                  }
                  pattern="[A-Za-z0-9._-]+"
                  required
                  value={form.username}
                />
              </label>
              <label className="field">
                รหัสผ่าน (อย่างน้อย 12 ตัวอักษร)
                <input
                  autoComplete="new-password"
                  className="input"
                  maxLength={128}
                  minLength={12}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                  required
                  type="password"
                  value={form.password}
                />
              </label>
              <label className="field">
                ยืนยันรหัสผ่าน
                <input
                  autoComplete="new-password"
                  className="input"
                  maxLength={128}
                  minLength={12}
                  onChange={(event) =>
                    setForm({ ...form, confirmPassword: event.target.value })
                  }
                  required
                  type="password"
                  value={form.confirmPassword}
                />
              </label>
              <button
                className="btn primary full"
                disabled={busy}
                type="submit"
              >
                <Key aria-hidden="true" size={17} />
                {busy ? "กำลังสร้างบัญชี..." : "เพิ่มผู้ดูแล"}
              </button>
            </form>
          </section>

          <section className="card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <h2>บัญชีผู้ดูแล</h2>
                <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                  มีผู้ดูแลทั้งหมด {admins.length} บัญชี
                </p>
              </div>
              <span className="step-number">
                <ShieldCheck aria-hidden="true" size={18} />
              </span>
            </div>
            <div className="stack" style={{ gap: 10, marginTop: 18 }}>
              {admins.length ? (
                admins.map((admin) => (
                  <article
                    key={admin._id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: 14,
                      border: "1px solid var(--line)",
                      borderRadius: 14,
                    }}
                  >
                    <span className="step-number">
                      <ShieldCheck aria-hidden="true" size={16} />
                    </span>
                    <span>
                      <strong style={{ display: "block" }}>
                        {admin.username}
                      </strong>
                      <span className="muted" style={{ fontSize: 12 }}>
                        {admin.createdAt
                          ? `สร้างเมื่อ ${new Intl.DateTimeFormat("th-TH", {
                              dateStyle: "medium",
                            }).format(new Date(admin.createdAt))}`
                          : "บัญชีเดิม"}
                      </span>
                    </span>
                    <span className="tag" style={{ marginLeft: "auto" }}>
                      {admin.isActive ? "ใช้งานได้" : "ปิดใช้งาน"}
                    </span>
                  </article>
                ))
              ) : (
                <p className="muted" style={{ fontSize: 13 }}>
                  ยังไม่มีบัญชีผู้ดูแล
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
