"use client";

import { FormEvent, useState } from "react";
import { ShieldCheck } from "@phosphor-icons/react";
import { Button } from "@cloudflare/kumo/components/button";
import { useRouter } from "next/navigation";
import PageHeader from "@/src/components/PageHeader";
import SectionHeader from "@/src/components/SectionHeader";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
        return;
      }

      router.push("/admin/dashboard");
    } catch {
      setError("เชื่อมต่อระบบไม่ได้ กรุณาลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader />
      <main className="page-content narrow page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">ครูผู้ดูแลงาน</span>
          <h1>เข้าสู่ระบบจัดการงาน</h1>
          <p>ดูภาพรวมซุ้ม บัญชีนักเรียน และประวัติการใช้งานทั้งหมด</p>
        </div>
        <section className="card">
          <SectionHeader
            description="ใช้บัญชีผู้ดูแลระบบส่วนกลาง"
            icon={<ShieldCheck aria-hidden="true" size={19} />}
            title="เข้าสู่ระบบผู้ดูแล"
          />
          <form className="stack" onSubmit={submit}>
            <label className="field">
              ชื่อผู้ใช้
              <input
                autoComplete="username"
                className="input"
                onChange={(event) => setUsername(event.target.value)}
                required
                value={username}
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
