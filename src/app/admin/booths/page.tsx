"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button, LinkButton } from "@cloudflare/kumo/components/button";
import QRCode from "qrcode";
import { DownloadSimple, Plus, Storefront } from "@phosphor-icons/react";
import EmptyState from "@/src/components/EmptyState";
import LogoutButton from "@/src/components/LogoutButton";
import PageHeader from "@/src/components/PageHeader";
import SectionHeader from "@/src/components/SectionHeader";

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
        <LinkButton href="/admin/students" size="sm" variant="ghost">
          บัญชีนักเรียน
        </LinkButton>
        <LinkButton href="/admin/dashboard" size="sm" variant="ghost">
          ภาพรวม
        </LinkButton>
        <LinkButton href="/admin/users" size="sm" variant="ghost">
          ผู้ดูแลระบบ
        </LinkButton>
        <LinkButton href="/admin/logs" size="sm" variant="ghost">
          ประวัติระบบ
        </LinkButton>
        <LogoutButton role="SUPER_ADMIN" redirectTo="/admin/login" />
      </PageHeader>
      <main className="page-content page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">จัดการซุ้มชุมนุม</span>
          <h1>จัดการซุ้มในงาน</h1>
          <p>สร้างซุ้มและ QR Code สำหรับติดตั้งบริเวณหน้าบูธ</p>
        </div>
        {error ? (
          <div className="status page-status" role="alert">
            {error}
          </div>
        ) : null}
        <div className="grid two admin-grid">
          <section className="card">
            <span className="tag">
              <Plus aria-hidden="true" size={13} /> เพิ่มซุ้มใหม่
            </span>
            <SectionHeader title="ข้อมูลซุ้ม" />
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
                  className="input color-input"
                  onChange={(event) =>
                    setForm({ ...form, themeColor: event.target.value })
                  }
                  type="color"
                  value={form.themeColor}
                />
              </label>
              <Button
                className="full"
                disabled={busy}
                loading={busy}
                size="lg"
                type="submit"
                variant="primary"
              >
                {busy ? "กำลังบันทึก..." : "สร้างซุ้ม"}
              </Button>
            </form>
          </section>
          <div className="stack">
            <section className="card">
              <SectionHeader
                description={`ทั้งหมด ${booths.length} ซุ้ม`}
                icon={<Storefront aria-hidden="true" size={18} />}
                title="ซุ้มทั้งหมด"
              />
              <div className="stack compact-list">
                {booths.length ? (
                  booths.map((booth) => (
                    <article className="list-item booth-item" key={booth._id}>
                      <div className="booth-info">
                        <span
                          className="step-number"
                          style={{
                            color: booth.themeColor,
                            background: `${booth.themeColor}16`,
                          }}
                        >
                          <Storefront aria-hidden="true" size={18} />
                        </span>
                        <div className="booth-copy">
                          <strong className="list-title booth-name">
                            {booth.name}
                          </strong>
                          <span className="muted list-subtitle">
                            /r/{booth.slug} ·{" "}
                            {booth.isActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                          </span>
                        </div>
                      </div>
                      <Button
                        onClick={() => showQr(booth)}
                        size="base"
                        type="button"
                        variant="outline"
                      >
                        QR
                      </Button>
                    </article>
                  ))
                ) : (
                  <EmptyState>ยังไม่มีซุ้มในระบบ</EmptyState>
                )}
              </div>
            </section>
            {selected ? (
              <section className="card qr-panel">
                <span className="eyebrow">QR Code ประจำซุ้ม</span>
                <h2>{selected.name}</h2>
                <p className="muted qr-url">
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
                <div className="hero-actions centered">
                  <LinkButton
                    download={`${selected.slug}-qr.png`}
                    href={qrPng}
                    size="base"
                    variant="primary"
                  >
                    <DownloadSimple aria-hidden="true" size={16} /> ดาวน์โหลด PNG
                  </LinkButton>
                  <LinkButton
                    download={`${selected.slug}-qr.svg`}
                    href={qrSvg}
                    size="base"
                    variant="outline"
                  >
                    <DownloadSimple aria-hidden="true" size={16} /> ดาวน์โหลด SVG
                  </LinkButton>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </main>
    </>
  );
}
