"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button, LinkButton } from "@cloudflare/kumo/components/button";
import { Plus, UsersThree } from "@phosphor-icons/react";
import EmptyState from "@/src/components/EmptyState";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";
import SectionHeader from "@/src/components/SectionHeader";

type Student = {
  _id: string;
  studentId: string;
  fullName: string;
  classroom: string;
  isActive: boolean;
};

type StudentForm = {
  studentId: string;
  fullName: string;
  classroom: string;
  password: string;
};

const initialForm: StudentForm = {
  studentId: "",
  fullName: "",
  classroom: "",
  password: "",
};

export default function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadStudents() {
    const response = await fetch("/api/admin/students");
    if (!response.ok) throw new Error("ไม่สามารถโหลดบัญชีนักเรียนได้");
    setStudents(await response.json());
  }

  useEffect(() => {
    loadStudents().catch((cause: Error) => setError(cause.message));
  }, []);

  async function createStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "สร้างบัญชีไม่สำเร็จ");
        return;
      }

      setForm(initialForm);
      setSuccess(`สร้างบัญชี ${result.studentId} เรียบร้อยแล้ว`);
      await loadStudents();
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
        <LinkButton href="/admin/booths" size="sm" variant="ghost">
          จัดการซุ้ม
        </LinkButton>
        <LinkButton href="/admin/users" size="sm" variant="ghost">
          ผู้ดูแลระบบ
        </LinkButton>
        <LinkButton href="/admin/logs" size="sm" variant="ghost">
          ประวัติระบบ
        </LinkButton>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">บัญชีนักเรียน</span>
          <h1>บัญชีนักเรียน</h1>
          <p>สร้างบัญชีให้นักเรียนใช้เข้าสู่ระบบก่อนลงทะเบียนที่ซุ้ม</p>
        </div>
        {error ? (
          <div className="status page-status" role="alert">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="status success page-status" role="status">
            {success} แจ้งรหัสผ่านให้นักเรียนเก็บรักษาไว้
          </div>
        ) : null}
        <div className="grid two admin-grid">
          <section className="card">
            <span className="tag">
              <Plus aria-hidden="true" size={13} /> เพิ่มบัญชี
            </span>
            <SectionHeader
              description="นักเรียนใช้รหัสนักเรียนและรหัสผ่านนี้เพื่อเข้าสู่ระบบ"
              title="สร้างบัญชีนักเรียน"
            />
            <form className="stack" onSubmit={createStudent}>
              <label className="field">
                รหัสนักเรียน
                <input
                  autoComplete="off"
                  className="input"
                  onChange={(event) =>
                    setForm({ ...form, studentId: event.target.value })
                  }
                  required
                  value={form.studentId}
                />
              </label>
              <label className="field">
                ชื่อ-นามสกุล
                <input
                  autoComplete="off"
                  className="input"
                  onChange={(event) =>
                    setForm({ ...form, fullName: event.target.value })
                  }
                  required
                  value={form.fullName}
                />
              </label>
              <label className="field">
                ห้อง / ชั้นปี
                <input
                  className="input"
                  onChange={(event) =>
                    setForm({ ...form, classroom: event.target.value })
                  }
                  placeholder="เช่น ม.5/2"
                  required
                  value={form.classroom}
                />
              </label>
              <label className="field">
                ตั้งรหัสผ่าน (อย่างน้อย 8 ตัวอักษร)
                <input
                  autoComplete="new-password"
                  className="input"
                  minLength={8}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                  required
                  type="password"
                  value={form.password}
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
                {busy ? "กำลังสร้างบัญชี..." : "สร้างบัญชีนักเรียน"}
              </Button>
            </form>
          </section>

          <section className="card">
            <SectionHeader
              description={`นักเรียนทั้งหมด ${students.length} คน`}
              icon={<UsersThree aria-hidden="true" size={18} />}
              title="บัญชีในระบบ"
            />
            <div className="stack compact-list">
              {students.length ? (
                students.map((student) => (
                  <article className="list-item" key={student._id}>
                    <span className="step-number">
                      <UsersThree aria-hidden="true" size={16} />
                    </span>
                    <span>
                      <strong className="list-title">{student.fullName}</strong>
                      <span className="muted list-subtitle">
                        {student.studentId} · {student.classroom}
                      </span>
                    </span>
                    <span
                      className={`tag list-tag ${
                        student.isActive ? "tag-active" : "tag-inactive"
                      }`}
                    >
                      {student.isActive ? "ใช้งานได้" : "ปิดใช้งาน"}
                    </span>
                  </article>
                ))
              ) : (
                <EmptyState>ยังไม่มีบัญชีนักเรียน</EmptyState>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
