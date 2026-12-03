import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  QrCode,
  ShieldCheck,
} from "@phosphor-icons/react/ssr";
import PageHeader from "@/src/components/PageHeader";

const steps = [
  { icon: QrCode, label: "สแกน QR Code ประจำซุ้ม" },
  { icon: ShieldCheck, label: "ยืนยันตัวตนด้วย PIN ณ หน้างาน" },
  { icon: Check, label: "ลงทะเบียนสำเร็จในไม่กี่วินาที" },
];

export default function Home() {
  return (
    <>
      <PageHeader>
        <Link href="/booth/login">เจ้าของซุ้ม</Link>
      </PageHeader>
      <main className="page-content hero">
        <section>
          <span className="eyebrow">ตลาดนัดชุมนุม · Club Fair</span>
          <h1 className="hero-title">
            พบชุมนุมที่ใช่
            <br />
            <span>เช็กอินได้ในไม่กี่วินาที</span>
          </h1>
          <p className="hero-copy">
            เข้าสู่ระบบด้วยบัญชีนักเรียน สแกน QR ที่หน้าซุ้ม แล้วกรอก PIN จากจอเจ้าของซุ้ม
            ไม่ต้องติดตั้งแอป
          </p>
          <div className="hero-actions">
            <Link className="btn primary" href="/student/login">
              เริ่มลงทะเบียน <ArrowUpRight aria-hidden="true" size={17} />
            </Link>
            <Link className="btn secondary" href="/booth/login">
              เข้าสู่ระบบเจ้าของซุ้ม
            </Link>
          </div>
        </section>
        <aside aria-label="ขั้นตอนการลงทะเบียน" className="hero-panel">
          <span className="tag">เช็กอินด้วย QR</span>
          <h2 style={{ margin: "18px 0 0", fontSize: 24 }}>
            เริ่มต้นง่ายใน 3 ขั้นตอน
          </h2>
          <p className="muted" style={{ margin: "8px 0 0", lineHeight: 1.7 }}>
            พร้อมออกไปทำความรู้จักกับทุกชุมนุมในงาน
          </p>
          <div className="hero-steps">
            {steps.map(({ icon: Icon, label }, index) => (
              <div className="hero-step" key={label}>
                <span className="step-number">
                  <Icon aria-hidden="true" size={17} />
                </span>
                <span>
                  <span
                    className="muted"
                    style={{ display: "block", fontSize: 11 }}
                  >
                    STEP 0{index + 1}
                  </span>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </main>
    </>
  );
}
