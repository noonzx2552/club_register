"use client";

import { FormEvent, useState } from "react";
import { CircleNotch, Key, Storefront } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import PageHeader from "@/src/components/PageHeader";

export default function BoothLogin() {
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
      const response = await fetch("/api/auth/booth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
        return;
      }

      router.push("/booth/live-pin");
    } catch {
      setError("เชื่อมต่อระบบไม่ได้ กรุณาลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader />
      <main className="page-content narrow page-main">
        <div className="page-heading">
          <span className="eyebrow">BOOTH OWNER</span>
          <h1>จัดการหน้าซุ้มของคุณ</h1>
          <p>เข้าสู่ระบบเพื่อเปิด PIN เช็กอินและติดตามผู้เข้าร่วมกิจกรรม</p>
        </div>
        <section className="card">
          <span className="brand-mark" style={{ marginBottom: 20 }}>
            <Storefront aria-hidden="true" size={20} />
          </span>
          <h2 style={{ fontSize: 20 }}>เข้าสู่ระบบเจ้าของซุ้ม</h2>
          <p className="muted" style={{ margin: "0 0 22px", fontSize: 13 }}>
            ใช้บัญชีที่ได้รับจากผู้ดูแลงาน
          </p>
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
