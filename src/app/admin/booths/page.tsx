"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowLeft,
  DownloadSimple,
  Plus,
  QrCode,
  Storefront,
} from "@phosphor-icons/react";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";

type Booth = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  themeColor?: string;
  isActive: boolean;
};

type BoothForm = {
  name: string;
  slug: string;
  description: string;
  ownerUsername: string;
  ownerPassword: string;
  themeColor: string;
};

const emptyForm: BoothForm = {
  name: "",
  slug: "",
  description: "",
  ownerUsername: "",
  ownerPassword: "",
  themeColor: "#2563eb",
};

export default function BoothManagement() {
  const [booths, setBooths] = useState<Booth[]>([]);
  const [form, setForm] = useState<BoothForm>(emptyForm);
  const [selected, setSelected] = useState<Booth | null>(null);
  const [qrPng, setQrPng] = useState("");
  const [qrSvg, setQrSvg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadBooths() {
    const response = await fetch("/api/admin/booths");
    if (!response.ok) throw new Error("ไม่สามารถโหลดรายการซุ้มได้");
    setBooths(await response.json());
  }

  useEffect(() => {
    loadBooths().catch((cause: Error) => setError(cause.message));
  }, []);

  async function createBooth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/admin/booths", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "สร้างซุ้มไม่สำเร็จ");
        return;
      }

      setForm(emptyForm);
      await loadBooths();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "เชื่อมต่อระบบไม่ได้");
    } finally {
      setBusy(false);
    }
  }

  async function showQr(booth: Booth) {
    const registrationUrl = `${window.location.origin}/r/${encodeURIComponent(booth.slug)}`;
    setSelected(booth);
    setQrPng(
      await QRCode.toDataURL(registrationUrl, { width: 280, margin: 2 }),
    );
    const svg = await QRCode.toString(registrationUrl, {
      type: "svg",
      width: 280,
      margin: 2,
    });
    setQrSvg(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }

  return (
    <>
      <PageHeader>
        <Link href="/admin/students">บัญชีนักเรียน</Link>
        <Link href="/admin/dashboard">
          <ArrowLeft aria-hidden="true" size={15} /> ภาพรวม
        </Link>
        <Link href="/admin/users">ผู้ดูแลระบบ</Link>
        <Link href="/admin/logs">ประวัติระบบ</Link>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main">
        <div className="page-heading">
          <span className="eyebrow">BOOTH MANAGEMENT</span>
          <h1>จัดการซุ้มในงาน</h1>
          <p>สร้างซุ้มและ QR Code สำหรับติดตั้งบริเวณหน้าบูธ</p>
        </div>
        {error ? (
          <div className="status" role="alert" style={{ marginBottom: 18 }}>
            {error}
          </div>
        ) : null}
        <div className="grid two" style={{ alignItems: "start" }}>
          <section className="card">
            <span className="tag">
              <Plus aria-hidden="true" size={13} /> เพิ่มซุ้มใหม่
            </span>
            <h2 style={{ marginTop: 16 }}>ข้อมูลซุ้ม</h2>
            <form className="stack" onSubmit={createBooth}>
              <label className="field">
                ชื่อชุมนุม
                <input
                  className="input"
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  required
                  value={form.name}
                />
              </label>
              <label className="field">
                Slug สำหรับ QR Code
                <input
                  className="input"
                  onChange={(event) =>
                    setForm({
                      ...form,
                      slug: event.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]/g, "-"),
                    })
                  }
                  placeholder="เช่น robotics-club"
                  required
                  value={form.slug}
                />
              </label>
              <label className="field">
                คำอธิบาย
                <textarea
                  className="input"
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  rows={3}
                  style={{ resize: "vertical" }}
                  value={form.description}
                />
              </label>
              <div className="grid two">
                <label className="field">
                  Username เจ้าของซุ้ม
                  <input
                    className="input"
                    onChange={(event) =>
                      setForm({ ...form, ownerUsername: event.target.value })
                    }
                    required
                    value={form.ownerUsername}
                  />
                </label>
                <label className="field">
                  Password เจ้าของซุ้ม
                  <input
                    className="input"
                    onChange={(event) =>
                      setForm({ ...form, ownerPassword: event.target.value })
                    }
                    required
                    type="password"
                    value={form.ownerPassword}
                  />
                </label>
              </div>
              <label className="field">
                สีประจำซุ้ม
                <input
                  className="input"
                  onChange={(event) =>
                    setForm({ ...form, themeColor: event.target.value })
                  }
                  style={{ height: 50, padding: 5 }}
                  type="color"
                  value={form.themeColor}
                />
              </label>
              <button
                className="btn primary full"
                disabled={busy}
                type="submit"
              >
                <Plus aria-hidden="true" size={17} />{" "}
                {busy ? "กำลังบันทึก..." : "สร้างซุ้ม"}
              </button>
            </form>
          </section>
          <div className="stack">
            <section className="card">
              <h2>
                ซุ้มทั้งหมด{" "}
                <span className="muted" style={{ fontSize: 14 }}>
                  ({booths.length})
                </span>
              </h2>
              <div className="stack" style={{ gap: 10, marginTop: 18 }}>
                {booths.length ? (
                  booths.map((booth) => (
                    <article
                      key={booth._id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: 14,
                        border: "1px solid var(--line)",
                        borderRadius: 15,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          minWidth: 0,
                        }}
                      >
                        <span
                          className="step-number"
                          style={{
                            color: booth.themeColor,
                            background: `${booth.themeColor}16`,
                          }}
                        >
                          <Storefront aria-hidden="true" size={18} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <strong
                            style={{
                              display: "block",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {booth.name}
                          </strong>
                          <span className="muted" style={{ fontSize: 12 }}>
                            /r/{booth.slug} ·{" "}
                            {booth.isActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                          </span>
                        </div>
                      </div>
                      <button
                        className="btn secondary"
                        onClick={() => showQr(booth)}
                        type="button"
                      >
                        <QrCode aria-hidden="true" size={16} /> QR
                      </button>
                    </article>
                  ))
                ) : (
                  <p className="muted">ยังไม่มีซุ้มในระบบ</p>
                )}
              </div>
            </section>
            {selected ? (
              <section className="card" style={{ textAlign: "center" }}>
                <span className="eyebrow">STATIC QR CODE</span>
                <h2>{selected.name}</h2>
                <p
                  className="muted"
                  style={{ overflowWrap: "anywhere", fontSize: 12 }}
                >
                  {window.location.origin}/r/{selected.slug}
                </p>
                {qrPng ? (
                  <img
                    alt={`QR Code for ${selected.name}`}
                    height={220}
                    src={qrPng}
                    width={220}
                  />
                ) : null}
                <div
                  className="hero-actions"
                  style={{ justifyContent: "center" }}
                >
                  <a
                    className="btn primary"
                    download={`${selected.slug}-qr.png`}
                    href={qrPng}
                  >
                    <DownloadSimple aria-hidden="true" size={16} /> ดาวน์โหลด PNG
                  </a>
                  <a
                    className="btn secondary"
                    download={`${selected.slug}-qr.svg`}
                    href={qrSvg}
                  >
                    <DownloadSimple aria-hidden="true" size={16} /> ดาวน์โหลด SVG
                  </a>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </main>
    </>
  );
}
