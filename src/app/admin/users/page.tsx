"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button, LinkButton } from "@cloudflare/kumo/components/button";
import { Plus, ShieldCheck } from "@phosphor-icons/react";
import EmptyState from "@/src/components/EmptyState";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";
import SectionHeader from "@/src/components/SectionHeader";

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
        <LinkButton href="/admin/dashboard" size="sm" variant="ghost">
          ภาพรวม
        </LinkButton>
        <LinkButton href="/admin/logs" size="sm" variant="ghost">
          ประวัติระบบ
        </LinkButton>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">บัญชีผู้ดูแลระบบ</span>
          <h1>ผู้ดูแลระบบ</h1>
          <p>เพิ่มบัญชีผู้ดูแลสำหรับจัดการระบบ โดยรหัสผ่านจะถูกจัดเก็บเป็น hash</p>
        </div>
        {error ? (
          <div className="status page-status" role="alert">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="status success page-status" role="status">
            {success}
          </div>
        ) : null}

        <div className="grid two admin-grid">
          <section className="card">
            <span className="tag">
              <Plus aria-hidden="true" size={13} /> เพิ่มผู้ดูแล
            </span>
            <SectionHeader
              description="ใช้ชื่อผู้ใช้ 3–32 ตัว และรหัสผ่านอย่างน้อย 12 ตัวอักษร"
              title="สร้างบัญชีผู้ดูแล"
            />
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
              <Button
                className="full"
                disabled={busy}
                loading={busy}
                size="lg"
                type="submit"
                variant="primary"
              >
                {busy ? "กำลังสร้างบัญชี..." : "เพิ่มผู้ดูแล"}
              </Button>
            </form>
          </section>

          <section className="card">
            <SectionHeader
              description={`มีผู้ดูแลทั้งหมด ${admins.length} บัญชี`}
              icon={<ShieldCheck aria-hidden="true" size={18} />}
              title="บัญชีผู้ดูแล"
            />
            <div className="stack compact-list">
              {admins.length ? (
                admins.map((admin) => (
                  <article className="list-item" key={admin._id}>
                    <span className="step-number">
                      <ShieldCheck aria-hidden="true" size={16} />
                    </span>
                    <span>
                      <strong className="list-title">{admin.username}</strong>
                      <span className="muted list-subtitle">
                        {admin.createdAt
                          ? `สร้างเมื่อ ${new Intl.DateTimeFormat("th-TH", {
                              dateStyle: "medium",
                            }).format(new Date(admin.createdAt))}`
                          : "บัญชีเดิม"}
                      </span>
                    </span>
                    <span className="tag list-tag">
                      {admin.isActive ? "ใช้งานได้" : "ปิดใช้งาน"}
                    </span>
                  </article>
                ))
              ) : (
                <EmptyState>ยังไม่มีบัญชีผู้ดูแล</EmptyState>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
