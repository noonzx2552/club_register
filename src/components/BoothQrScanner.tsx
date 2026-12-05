"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CircleNotch } from "@phosphor-icons/react";
import { Button } from "@cloudflare/kumo/components/button";
import { Html5Qrcode } from "html5-qrcode";

type BoothQrScannerProps = {
  onScan: (value: string) => void;
};

const scannerId = "booth-qr-reader";

export default function BoothQrScanner({ onScan }: BoothQrScannerProps) {
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(true);
  const [canRetry, setCanRetry] = useState(false);
  const onScanRef = useRef(onScan);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const activeRef = useRef(false);
  const startingScannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  const startScanner = useCallback(async () => {
    if (!window.isSecureContext) {
      setStarting(false);
      setCanRetry(false);
      setError("การใช้กล้องต้องเปิดเว็บไซต์ผ่าน HTTPS หรือ localhost");
      return;
    }

    const scanner = scannerRef.current;
    if (!scanner || startingScannerRef.current === scanner) return;

    startingScannerRef.current = scanner;
    activeRef.current = true;
    setStarting(true);
    setError("");
    setCanRetry(false);

    try {
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          if (!activeRef.current || scannerRef.current !== scanner) return;
          activeRef.current = false;
          onScanRef.current(decodedText);
          void scanner
            .stop()
            .then(() => scanner.clear())
            .catch(() => undefined);
        },
        () => undefined,
      );
      if (activeRef.current && scannerRef.current === scanner) {
        setStarting(false);
      } else if (scannerRef.current !== scanner && scanner.isScanning) {
        await scanner.stop();
        scanner.clear();
      }
    } catch {
      if (activeRef.current && scannerRef.current === scanner) {
        setStarting(false);
        setCanRetry(true);
        setError(
          "เปิดกล้องไม่ได้ หากเคยบล็อกสิทธิ์ไว้ ให้เปลี่ยนการอนุญาตกล้องในการตั้งค่าเบราว์เซอร์ แล้วลองอีกครั้ง",
        );
      }
    } finally {
      if (startingScannerRef.current === scanner) {
        startingScannerRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    const scanner = new Html5Qrcode(scannerId, { verbose: false });
    scannerRef.current = scanner;
    activeRef.current = true;
    void startScanner();

    return () => {
      activeRef.current = false;
      if (scannerRef.current === scanner) scannerRef.current = null;
      if (startingScannerRef.current === scanner) {
        startingScannerRef.current = null;
      }
      if (scanner.isScanning) {
        void scanner
          .stop()
          .then(() => scanner.clear())
          .catch(() => undefined);
      }
    };
  }, [startScanner]);

  return (
    <div className="scanner-panel">
      {starting ? (
        <div className="scanner-loading">
          <CircleNotch aria-hidden="true" className="spin" size={20} />
          กำลังเปิดกล้อง...
        </div>
      ) : null}
      <div aria-label="กล้องสแกน QR ซุ้ม" id={scannerId} />
      {error ? (
        <>
          <p className="status" role="alert">
            <Camera aria-hidden="true" size={16} /> {error}
          </p>
          {canRetry ? (
            <Button
              className="full"
              disabled={starting}
              icon={Camera}
              loading={starting}
              onClick={() => void startScanner()}
              size="lg"
              type="button"
              variant="primary"
            >
              {starting ? "กำลังขอใช้กล้อง..." : "ขออนุญาตกล้องอีกครั้ง"}
            </Button>
          ) : null}
        </>
      ) : null}
      <p className="muted scanner-hint">
        หันกล้องไปที่ QR Code ประจำซุ้ม ระบบจะเลือกซุ้มให้อัตโนมัติ
      </p>
    </div>
  );
}
