"use client";

import dynamic from "next/dynamic";
import {
  ClipboardEvent,
  FormEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { Button, LinkButton } from "@cloudflare/kumo/components/button";
import {
  Check,
  ClockCounterClockwise,
  CircleNotch,
  QrCode,
} from "@phosphor-icons/react";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";
import EmptyState from "@/src/components/EmptyState";
import SectionHeader from "@/src/components/SectionHeader";

const BoothQrScanner = dynamic(
  () => import("@/src/components/BoothQrScanner"),
  { ssr: false },
);

type StudentProfile = {
  studentId: string;
  fullName: string;
  classroom: string;
};

type CheckInRecord = {
  id: string;
  boothName: string;
  checkedInAt: string;
};

export default function CheckIn() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [authLoading, setAuthLoading] = useState(true);
  const [boothSlug, setBoothSlug] = useState("");
  const [scanning, setScanning] = useState(false);
  const [pin, setPin] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const pinRefs = useRef<Array<HTMLInputElement | null>>([]);
  const router = useRouter();

  const loadCheckIns = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError("");
    try {
      const response = await fetch("/api/student/check-ins");
      if (!response.ok) {
        throw new Error("ไม่สามารถโหลดประวัติการลงทะเบียนได้");
      }
      setCheckIns(await response.json());
    } catch (cause) {
      setHistoryError(
        cause instanceof Error ? cause.message : "โหลดประวัติไม่สำเร็จ",
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setBoothSlug(params.get("booth") || "");

    let active = true;
    fetch("/api/auth/student")
      .then(async (response) => {
        if (!response.ok) {
          const next = `${window.location.pathname}${window.location.search}`;
          router.replace(`/student/login?next=${encodeURIComponent(next)}`);
          return null;
        }
        return (await response.json()) as StudentProfile;
      })
      .then((profile) => {
        if (active && profile) setStudent(profile);
      })
      .catch(() => {
        if (active) setMessage("ตรวจสอบบัญชีไม่ได้ กรุณาโหลดหน้าใหม่");
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (student) void loadCheckIns();
  }, [student, loadCheckIns]);

  const handleQrScan = useCallback(
    (value: string) => {
      try {
        const url = new URL(value, window.location.origin);
        const match = url.pathname.match(/^\/r\/([a-z0-9-]+)\/?$/i);
        if (!match) {
          setMessage("QR Code นี้ไม่ใช่ QR ประจำซุ้มของงาน");
          setScanning(false);
          return;
        }

        const slug = decodeURIComponent(match[1]);
        setBoothSlug(slug);
        setPin("");
        setMessage("");
        setComplete(false);
        setScanning(false);
        router.replace(`/check-in?booth=${encodeURIComponent(slug)}`);
      } catch {
        setMessage("อ่าน QR Code ไม่สำเร็จ กรุณาลองสแกนอีกครั้ง");
        setScanning(false);
      }
    },
    [router],
  );

  function handlePinChange(index: number, value: string) {
    const digits = value.replace(/\D/g, "");
    if (!digits) {
      setPin((current) => current.slice(0, index) + current.slice(index + 1));
      return;
    }

    setPin((current) =>
      (current.slice(0, index) + digits + current.slice(index + 1)).slice(0, 6),
    );
    pinRefs.current[Math.min(index + digits.length, 5)]?.focus();
  }

  function handlePinKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !pin[index] && index > 0) {
      pinRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0)
      pinRefs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < 5)
      pinRefs.current[index + 1]?.focus();
  }

  function handlePinPaste(event: ClipboardEvent<HTMLInputElement>) {
    const digits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!digits) return;
    event.preventDefault();
    setPin(digits);
    pinRefs.current[Math.min(digits.length, 5)]?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      const response = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: boothSlug, pin }),
      });
      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "ไม่สามารถลงทะเบียนได้ กรุณาลองอีกครั้ง");
        return;
      }

      setComplete(true);
      void loadCheckIns();
    } catch {
      setMessage("เชื่อมต่อระบบไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader>
        <LinkButton href="/" size="sm" variant="ghost">
          กลับหน้าหลัก
        </LinkButton>
        <LogoutButton role="STUDENT" redirectTo="/student/login" />
      </PageHeader>
      <main className="page-content narrow page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">ลงทะเบียนเข้าร่วมชุมนุม</span>
          <h1>ลงทะเบียนเข้าร่วมชุมนุม</h1>
          <p>เข้าสู่ระบบแล้วสแกน QR ของซุ้ม จากนั้นกรอก PIN 6 หลัก</p>
        </div>
        <section className="card">
          {authLoading ? (
            <div className="scanner-loading">
              <CircleNotch aria-hidden="true" className="spin" size={20} />
              กำลังตรวจสอบบัญชี...
            </div>
          ) : !student ? (
            <EmptyState>
              {message || "กรุณาเข้าสู่ระบบนักเรียนก่อนลงทะเบียน"}
            </EmptyState>
          ) : complete ? (
            <div className="success-panel">
              <span className="success-mark">
                <Check aria-hidden="true" size={44} strokeWidth={3} />
              </span>
              <span className="eyebrow">ลงทะเบียนสำเร็จ</span>
              <h2 style={{ margin: "0 0 8px", fontSize: 26 }}>
                ขอบคุณที่มาร่วมงาน!
              </h2>
              <p className="muted" style={{ margin: 0 }}>
                บันทึกการลงทะเบียนของคุณเรียบร้อยแล้ว
              </p>
            </div>
          ) : (
            <div className="stack">
              <div className="student-badge">
                <span className="step-number">
                  <Check aria-hidden="true" size={16} />
                </span>
                <span>
                  <strong>{student.fullName}</strong>
                  <span
                    className="muted"
                    style={{ display: "block", fontSize: 12 }}
                  >
                    {student.studentId} · {student.classroom}
                  </span>
                </span>
              </div>

              {!boothSlug ? (
                <div className="stack">
                  <SectionHeader
                    description="อนุญาตการใช้กล้อง แล้วหันไปที่ QR ที่ติดอยู่หน้าซุ้ม"
                    title="สแกน QR Code ประจำซุ้ม"
                  />
                  {scanning ? (
                    <>
                      <BoothQrScanner onScan={handleQrScan} />
                      <Button
                        className="full"
                        onClick={() => setScanning(false)}
                        size="lg"
                        type="button"
                        variant="outline"
                      >
                        ปิดกล้อง
                      </Button>
                    </>
                  ) : (
                    <Button
                      className="full"
                      onClick={() => {
                        setMessage("");
                        setScanning(true);
                      }}
                      size="lg"
                      type="button"
                      variant="primary"
                    >
                      เปิดกล้องสแกน QR ซุ้ม
                    </Button>
                  )}
                  {message ? (
                    <div className="status" role="alert">
                      {message}
                    </div>
                  ) : null}
                </div>
              ) : (
                <form className="stack" onSubmit={submit}>
                  <div className="booth-selected">
                    <span className="step-number">
                      <QrCode aria-hidden="true" size={17} />
                    </span>
                    <span>
                      <span
                        className="muted"
                        style={{ display: "block", fontSize: 11 }}
                      >
                        สแกน QR ซุ้มสำเร็จ
                      </span>
                      <strong>{boothSlug}</strong>
                    </span>
                    <Button
                      onClick={() => {
                        setBoothSlug("");
                        setPin("");
                        setMessage("");
                        router.replace("/check-in");
                      }}
                      size="sm"
                      type="button"
                      variant="ghost"
                    >
                      เปลี่ยนซุ้ม
                    </Button>
                  </div>
                  <div className="field">
                    PIN 6 หลักจากหน้าจอเจ้าของซุ้ม
                    <div aria-label="PIN 6 หลัก" className="otp">
                      {Array.from({ length: 6 }, (_, index) => (
                        <input
                          aria-label={`ตัวเลข PIN หลักที่ ${index + 1}`}
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          inputMode="numeric"
                          key={index}
                          maxLength={6}
                          onChange={(event) =>
                            handlePinChange(index, event.target.value)
                          }
                          onKeyDown={(event) => handlePinKeyDown(index, event)}
                          onPaste={handlePinPaste}
                          ref={(element) => {
                            pinRefs.current[index] = element;
                          }}
                          value={pin[index] || ""}
                        />
                      ))}
                    </div>
                    <span
                      className="muted"
                      style={{ fontSize: 12, fontWeight: 400 }}
                    >
                      PIN เปลี่ยนทุก 1 นาที กรุณากรอกรหัสที่เห็นหน้าซุ้ม
                    </span>
                  </div>
                  {message ? (
                    <div className="status" role="alert">
                      {message}
                    </div>
                  ) : null}
                  <Button
                    className="full"
                    disabled={busy || pin.length !== 6}
                    loading={busy}
                    size="lg"
                    type="submit"
                    variant="primary"
                  >
                    {busy ? "กำลังตรวจสอบ..." : "ยืนยันการลงทะเบียน"}
                  </Button>
                </form>
              )}
            </div>
          )}
        </section>
        {student ? (
          <section
            aria-labelledby="student-checkin-history"
            className="card student-history-card"
          >
            <SectionHeader
              description="ซุ้มที่คุณลงทะเบียนแล้ว พร้อมวันและเวลาที่ลงทะเบียน"
              icon={<ClockCounterClockwise aria-hidden="true" size={18} />}
              title={<span id="student-checkin-history">ประวัติการลงทะเบียน</span>}
            />
            {historyError ? (
              <div className="status" role="alert">
                {historyError}
              </div>
            ) : historyLoading && checkIns.length === 0 ? (
              <div className="scanner-loading">
                <CircleNotch aria-hidden="true" className="spin" size={18} />
                กำลังโหลดประวัติ...
              </div>
            ) : checkIns.length ? (
              <div className="stack history-list">
                {checkIns.map((checkIn) => (
                  <article className="student-history-item" key={checkIn.id}>
                    <span className="step-number">
                      <Check aria-hidden="true" size={16} />
                    </span>
                    <span className="student-history-info">
                      <strong style={{ display: "block" }}>
                        {checkIn.boothName}
                      </strong>
                    </span>
                    <time
                      className="student-history-time muted"
                      dateTime={checkIn.checkedInAt}
                    >
                      {new Intl.DateTimeFormat("th-TH", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(checkIn.checkedInAt))}
                    </time>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState>
                {historyLoading ? "กำลังโหลดประวัติ..." : "ยังไม่มีประวัติการลงทะเบียน"}
              </EmptyState>
            )}
          </section>
        ) : null}
      </main>
    </>
  );
}
