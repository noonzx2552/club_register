"use client";

import { FormEvent, useState } from "react";
import { CircleNotch, Key, UserCircle } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import PageHeader from "@/src/components/PageHeader";

export default function StudentLogin() {
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }

      const requestedNext =
        new URLSearchParams(window.location.search).get("next") || "/check-in";
      const nextPath =
        requestedNext.startsWith("/") && !requestedNext.startsWith("//")
          ? requestedNext
          : "/check-in";
      router.replace(nextPath);
    } catch {
      setError("เชื่อมต่อระบบไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader />
      <main className="page-content narrow page-main">
        <div className="page-heading">
          <span className="eyebrow">STUDENT ACCOUNT</span>
          <h1>เข้าสู่ระบบนักเรียน</h1>
          <p>ใช้บัญชีที่ได้รับจากผู้ดูแลงาน ก่อนสแกน QR และเช็กอินแต่ละซุ้ม</p>
        </div>
        <section className="card">
          <span className="brand-mark" style={{ marginBottom: 20 }}>
            <UserCircle aria-hidden="true" size={20} />
          </span>
          <h2 style={{ fontSize: 20 }}>บัญชีนักเรียน</h2>
          <p className="muted" style={{ margin: "0 0 22px", fontSize: 13 }}>
            หากยังไม่มีบัญชี กรุณาติดต่อผู้ดูแลงาน
          </p>
          <form className="stack" onSubmit={submit}>
            <label className="field">
              รหัสนักเรียน
              <input
                autoComplete="username"
                className="input"
                inputMode="text"
                onChange={(event) => setStudentId(event.target.value)}
                required
                value={studentId}
              />
            </label>
            <label className="field">
              รหัสผ่าน
              <input
                autoComplete="current-password"
                className="input"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            {error ? (
              <div className="status" role="alert">
                {error}
              </div>
            ) : null}
            <button className="btn primary full" disabled={busy} type="submit">
              {busy ? (
                <CircleNotch aria-hidden="true" className="spin" size={18} />
              ) : (
                <Key aria-hidden="true" size={17} />
              )}
              {busy ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </button>
          </form>
        </section>
      </main>
    </>
  );
}
