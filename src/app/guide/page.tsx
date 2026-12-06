import { LinkButton } from "@cloudflare/kumo/components/button";
import PageHeader from "@/src/components/PageHeader";

const guideSteps = [
  {
    title: "เข้าสู่ระบบ",
    description: "ใช้รหัสนักเรียนและรหัสผ่านที่ได้จากผู้ดูแลงาน ล็อกอินครั้งเดียวก่อนเริ่มเดินงาน",
  },
  {
    title: "สแกน QR หน้าซุ้ม",
    description: "เมื่อเจอชุมนุมที่สนใจ ให้เปิดกล้องจากหน้าลงทะเบียนแล้วสแกน QR ที่หน้าซุ้ม",
  },
  {
    title: "ใส่ PIN 6 หลัก",
    description: "ดูรหัส PIN จากจอของเจ้าของชุมนุม กรอกให้ครบ ระบบจะบันทึกการเข้าร่วมทันที",
  },
];

export default function GuidePage() {
  return (
    <>
      <PageHeader>
        <LinkButton href="/" size="sm" variant="ghost">
          หน้าหลัก
        </LinkButton>
        <LinkButton href="/clubs" size="sm" variant="ghost">
          รายชื่อชุมนุม
        </LinkButton>
      </PageHeader>
      <main className="page-content narrow page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">วิธีใช้งาน</span>
          <h1>ลงทะเบียนชุมนุมทำอย่างไร</h1>
          <p>ทำตาม 3 ขั้นตอนนี้ ใช้เวลาไม่นานและไม่ต้องติดตั้งแอป</p>
        </div>
        <section aria-label="ขั้นตอนการใช้งาน" className="stack guide-steps">
          {guideSteps.map((step, index) => (
            <article className="card guide-step" key={step.title}>
              <span aria-hidden="true" className="guide-step-number">
                {index + 1}
              </span>
              <div>
                <h2>{step.title}</h2>
                <p>{step.description}</p>
              </div>
            </article>
          ))}
        </section>
        <LinkButton
          className="guide-action"
          href="/student/login"
          size="lg"
          variant="primary"
        >
          เริ่มลงทะเบียน
        </LinkButton>
      </main>
    </>
  );
}
