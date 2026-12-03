"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowsOutSimple,
  ArrowClockwise,
  CircleNotch,
  ShieldCheck,
  UsersThree,
} from "@phosphor-icons/react";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";

type WakeLockApi = {
  request: (type: "screen") => Promise<{ release: () => Promise<void> }>;
};

type WakeLockNavigator = Navigator & {
  wakeLock?: WakeLockApi;
};

export default function LivePin() {
  const [pin, setPin] = useState("------");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wakeLockEnabled, setWakeLockEnabled] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);

  const loadPin = useCallback(async () => {
    try {
      const response = await fetch("/api/booth/pin");
      if (!response.ok) throw new Error("เซสชันหมดอายุ กรุณาเข้าสู่ระบบเจ้าของซุ้มใหม่");
      const result = await response.json();
      setPin(result.pin);
      setSeconds(result.ttl);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "โหลด PIN ไม่สำเร็จ");
    }
  }, []);

  useEffect(() => {
    void loadPin();
    const refresh = window.setInterval(() => void loadPin(), 5000);
    const countdown = window.setInterval(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    const onFullscreenChange = () =>
      setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      window.clearInterval(refresh);
      window.clearInterval(countdown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      void wakeLock.current?.release();
    };
  }, [loadPin]);

  async function rotatePin() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/booth/pin", { method: "POST" });
      if (!response.ok) throw new Error("ไม่สามารถสุ่ม PIN ใหม่ได้");
      await loadPin();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "ไม่สามารถสุ่ม PIN ใหม่ได้");
    } finally {
      setBusy(false);
    }
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen();
  }

  async function toggleWakeLock() {
    if (wakeLock.current) {
      await wakeLock.current.release();
      wakeLock.current = null;
      setWakeLockEnabled(false);
      return;
    }

    const api = (navigator as WakeLockNavigator).wakeLock;
    if (!api) {
      setError("เบราว์เซอร์นี้ไม่รองรับการป้องกันหน้าจอดับ");
      return;
    }

    try {
      wakeLock.current = await api.request("screen");
      setWakeLockEnabled(true);
      setError("");
    } catch {
      setError("เปิดโหมดป้องกันหน้าจอดับไม่ได้");
    }
  }

  return (
    <>
      <PageHeader>
        <Link href="/booth/dashboard">
          <UsersThree aria-hidden="true" size={15} /> รายชื่อผู้ลงทะเบียน
        </Link>
        <LogoutButton role="BOOTH_OWNER" redirectTo="/booth/login" />
      </PageHeader>
      <main className="live-screen">
        <section className="live-content">
          <span className="eyebrow" style={{ color: "#b7aaff" }}>
            <ShieldCheck aria-hidden="true" size={16} /> CLUB FAIR · LIVE
            CHECK-IN
          </span>
          <h1 style={{ margin: 0, fontSize: "clamp(22px, 4vw, 34px)" }}>
            PIN สำหรับลงทะเบียน
          </h1>
          <p style={{ margin: "10px 0 0", color: "#9da5ba" }}>
            กรอกรหัสนี้บนโทรศัพท์ของผู้เข้าร่วมงาน
          </p>
          <div aria-live="polite" className="live-pin">
            <span className="sr-only">{pin}</span>
            {Array.from(pin.padEnd(6, "-")).map((digit, index) => (
              <span aria-hidden="true" key={`${index}-${digit}`}>
                {digit}
              </span>
            ))}
          </div>
          <div className="muted" style={{ color: "#c4c9d6", fontSize: 14 }}>
            PIN จะเปลี่ยนในอีก{" "}
            <strong style={{ color: "white" }}>{seconds}</strong> วินาที
          </div>
          <div
            aria-label={`PIN หมดอายุใน ${seconds} วินาที`}
            className="countdown-track"
          >
            <span
              style={{ width: `${Math.min(100, (seconds / 60) * 100)}%` }}
            />
          </div>
          {error ? (
            <div
              className="status"
              role="alert"
              style={{ maxWidth: 480, margin: "0 auto 18px" }}
            >
              {error}
            </div>
          ) : null}
          <div
            className="hero-actions"
            style={{ justifyContent: "center", marginTop: 0 }}
          >
            <button
              className="btn primary"
              disabled={busy}
              onClick={rotatePin}
              type="button"
            >
              {busy ? (
                <CircleNotch aria-hidden="true" className="spin" size={17} />
              ) : (
                <ArrowClockwise aria-hidden="true" size={17} />
              )}
              สุ่ม PIN ใหม่ทันที
            </button>
            <button
              className="btn secondary"
              onClick={toggleFullscreen}
              type="button"
            >
              <ArrowsOutSimple aria-hidden="true" size={17} />{" "}
              {fullscreen ? "ออกจากเต็มจอ" : "เต็มจอ"}
            </button>
            <button
              className="btn secondary"
              onClick={toggleWakeLock}
              type="button"
            >
              {wakeLockEnabled ? "ปิดโหมดหน้าจอติด" : "ป้องกันหน้าจอดับ"}
            </button>
          </div>
        </section>
      </main>
    </>
  );
}
