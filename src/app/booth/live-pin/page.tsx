"use client";

import { Button, LinkButton } from "@cloudflare/kumo/components/button";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowsOutSimple,
  ArrowClockwise,
  ShieldCheck,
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
        <LinkButton href="/booth/dashboard" size="sm" variant="ghost">
          รายชื่อผู้ลงทะเบียน
        </LinkButton>
        <LogoutButton role="BOOTH_OWNER" redirectTo="/booth/login" />
      </PageHeader>
      <main className="live-screen" id="main-content">
        <section className="live-content">
          <span className="eyebrow live-eyebrow">
            <ShieldCheck aria-hidden="true" size={16} /> CLUB FAIR · LIVE
            CHECK-IN
          </span>
          <h1 className="live-title">PIN สำหรับลงทะเบียน</h1>
          <p className="live-copy">กรอกรหัสนี้บนโทรศัพท์ของผู้เข้าร่วมงาน</p>
          <div aria-live="polite" className="live-pin">
            <span className="sr-only">{pin}</span>
            {Array.from(pin.padEnd(6, "-")).map((digit, index) => (
              <span aria-hidden="true" key={`${index}-${digit}`}>
                {digit}
              </span>
            ))}
          </div>
          <div className="live-countdown-label">
            PIN จะเปลี่ยนในอีก{" "}
            <strong className="live-countdown-value">{seconds}</strong> วินาที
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
            <div className="status live-status" role="alert">
              {error}
            </div>
          ) : null}
          <div className="hero-actions centered">
            <Button
              disabled={busy}
              icon={ArrowClockwise}
              loading={busy}
              onClick={rotatePin}
              size="lg"
              type="button"
              variant="primary"
            >
              {busy ? "กำลังสุ่ม PIN..." : "สุ่ม PIN ใหม่ทันที"}
            </Button>
            <Button
              icon={ArrowsOutSimple}
              onClick={toggleFullscreen}
              size="lg"
              type="button"
              variant="outline"
            >
              {fullscreen ? "ออกจากเต็มจอ" : "เต็มจอ"}
            </Button>
            <Button
              onClick={toggleWakeLock}
              size="lg"
              type="button"
              variant="outline"
            >
              {wakeLockEnabled ? "ปิดโหมดหน้าจอติด" : "ป้องกันหน้าจอดับ"}
            </Button>
          </div>
        </section>
      </main>
    </>
  );
}
