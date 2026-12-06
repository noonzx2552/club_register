"use client";

import { FormEvent, useState } from "react";
import { UserCircle } from "@phosphor-icons/react";
import { Button } from "@cloudflare/kumo/components/button";
import { useRouter } from "next/navigation";
import PageHeader from "@/src/components/PageHeader";
import SectionHeader from "@/src/components/SectionHeader";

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
      <main className="page-content narrow page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">นักเรียน</span>
          <h1>เข้าสู่ระบบเพื่อเริ่มเดินงาน</h1>
          <p>ล็อกอินครั้งเดียว สแกน QR ที่ซุ้ม แล้วกรอก PIN บนจอร้าน</p>
        </div>
        <section className="card">
          <SectionHeader
            description="หากยังไม่มีบัญชี กรุณาติดต่อผู้ดูแลงาน"
            icon={<UserCircle aria-hidden="true" size={19} />}
            title="บัญชีนักเรียน"
          />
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
            <Button
              className="login-submit"
              disabled={busy}
              loading={busy}
              size="lg"
              type="submit"
              variant="primary"
            >
              {busy ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </Button>
          </form>
        </section>
      </main>
    </>
  );
}
