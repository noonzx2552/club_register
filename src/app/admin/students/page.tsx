"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Key, Plus, UsersThree } from "@phosphor-icons/react";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";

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
        <Link href="/admin/dashboard">
          <ArrowLeft aria-hidden="true" size={15} /> ภาพรวม
        </Link>
        <Link href="/admin/booths">จัดการซุ้ม</Link>
        <Link href="/admin/users">ผู้ดูแลระบบ</Link>
        <Link href="/admin/logs">ประวัติระบบ</Link>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main">
        <div className="page-heading">
          <span className="eyebrow">STUDENT ACCOUNTS</span>
          <h1>บัญชีนักเรียน</h1>
          <p>สร้างบัญชีให้นักเรียนใช้เข้าสู่ระบบก่อนเช็กอินที่ซุ้ม</p>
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
            {success} แจ้งรหัสผ่านให้นักเรียนเก็บรักษาไว้
          </div>
        ) : null}
        <div className="grid two" style={{ alignItems: "start" }}>
          <section className="card">
            <span className="tag">
              <Plus aria-hidden="true" size={13} /> เพิ่มบัญชี
            </span>
            <h2 style={{ marginTop: 16 }}>สร้างบัญชีนักเรียน</h2>
            <p className="muted" style={{ margin: "0 0 20px", fontSize: 13 }}>
              นักเรียนใช้รหัสนักเรียนและรหัสผ่านนี้เพื่อเข้าสู่ระบบ
            </p>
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
              <button
                className="btn primary full"
                disabled={busy}
                type="submit"
              >
                <Key aria-hidden="true" size={17} />
                {busy ? "กำลังสร้างบัญชี..." : "สร้างบัญชีนักเรียน"}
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
                <h2>บัญชีในระบบ</h2>
                <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                  นักเรียนทั้งหมด {students.length} คน
                </p>
              </div>
              <span className="step-number">
                <UsersThree aria-hidden="true" size={18} />
              </span>
            </div>
            <div className="stack" style={{ gap: 10, marginTop: 18 }}>
              {students.length ? (
                students.map((student) => (
                  <article
                    key={student._id}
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
                      <UsersThree aria-hidden="true" size={16} />
                    </span>
                    <span>
                      <strong style={{ display: "block" }}>
                        {student.fullName}
                      </strong>
                      <span className="muted" style={{ fontSize: 12 }}>
                        {student.studentId} · {student.classroom}
                      </span>
                    </span>
                    <span
                      className="tag"
                      style={{
                        marginLeft: "auto",
                        color: student.isActive ? "#16703b" : "#7c4050",
                        background: student.isActive ? "#e8f8ed" : "#fcecef",
                      }}
                    >
                      {student.isActive ? "ใช้งานได้" : "ปิดใช้งาน"}
                    </span>
                  </article>
                ))
              ) : (
                <p className="muted" style={{ fontSize: 13 }}>
                  ยังไม่มีบัญชีนักเรียน
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
