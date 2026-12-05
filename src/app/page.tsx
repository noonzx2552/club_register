import { LinkButton } from "@cloudflare/kumo/components/button";
import LandingMobileMenu from "@/src/components/LandingMobileMenu";
import {
  CalendarBlank,
  MapPin,
  UsersThree,
  Clock,
} from "@phosphor-icons/react/ssr";
import PageHeader from "@/src/components/PageHeader";
import { connectDB } from "@/src/lib/db";
import { Booth } from "@/src/models";

export const dynamic = "force-dynamic";

const steps = [
  { label: "เข้าสู่ระบบด้วยบัญชีนักเรียน" },
  { label: "สแกน QR หน้าซุ้มที่สนใจ" },
  { label: "ใส่ PIN จากจอเจ้าของชุมนุม" },
];

export default async function Home() {
  await connectDB();
  const clubCount = await Booth.countDocuments({ isActive: true });

  return (
    <>
      <PageHeader>
        <div className="landing-desktop-nav">
          <LinkButton
            className="landing-nav-link"
            href="/guide"
            size="sm"
            variant="ghost"
          >
            วิธีใช้งาน
          </LinkButton>
          <LinkButton
            className="landing-nav-link"
            href="/clubs"
            size="sm"
            variant="ghost"
          >
            รายชื่อชุมนุม
          </LinkButton>
          <LinkButton
            className="landing-owner-link"
            href="/booth/login"
            size="sm"
            variant="outline"
          >
            เจ้าของชุมนุม
          </LinkButton>
        </div>
        <LandingMobileMenu />
      </PageHeader>
      <main className="landing-page" id="main-content">
        <section aria-labelledby="landing-title" className="landing-hero">
          <div className="landing-hero-copy">
            <p className="landing-kicker">โรงเรียนระยองวิทยาคม</p>
            <h1 className="landing-title" id="landing-title">
              เดินตลาดนัด
              <br />
              แล้วเช็กอินที่ชุมนุมที่ชอบ
            </h1>
            <p className="landing-description">
              ล็อกอินครั้งเดียว สแกน QR หน้าซุ้ม ใส่ PIN จากจอ ก็จบ
            </p>
            <div className="landing-actions">
              <LinkButton
                className="landing-primary-action"
                href="/student/login"
                size="lg"
                variant="primary"
              >
                เริ่มลงทะเบียน
              </LinkButton>
              <LinkButton
                className="landing-secondary-action"
                href="/booth/login"
                size="lg"
                variant="outline"
              >
                เข้าสู่ระบบเจ้าของชุมนุม
              </LinkButton>
            </div>
          </div>
        </section>

        <section aria-labelledby="event-info-title" className="event-info">
          <h2 className="sr-only" id="event-info-title">
            ข้อมูลการจัดงาน
          </h2>
          <div className="event-info-item">
            <CalendarBlank aria-hidden="true" size={20} weight="regular" />
            <span>
              <strong>วันที่</strong>
              <small>ยังไม่มีข้อมูล</small>
            </span>
          </div>
          <div className="event-info-item">
            <Clock aria-hidden="true" size={20} weight="regular" />
            <span>
              <strong>เวลา</strong>
              <small>ยังไม่มีข้อมูล</small>
            </span>
          </div>
          <div className="event-info-item">
            <MapPin aria-hidden="true" size={20} weight="regular" />
            <span>
              <strong>สถานที่</strong>
              <small>ยังไม่มีข้อมูล</small>
            </span>
          </div>
          <div className="event-info-item">
            <UsersThree aria-hidden="true" size={20} weight="regular" />
            <span>
              <strong>จำนวนชุมนุม</strong>
              <small>{clubCount} ชุมนุม</small>
            </span>
          </div>
        </section>

        <section
          aria-labelledby="steps-title"
          className="landing-steps-section"
        >
          <div className="landing-section-heading">
            <p className="landing-kicker">เริ่มต้นได้จากมือถือ</p>
            <h2 id="steps-title">เช็กอินง่าย ๆ ใน 3 ขั้นตอน</h2>
          </div>
          <ol className="landing-steps">
            {steps.map(({ label }, index) => (
              <li className="landing-step" key={label}>
                <span aria-hidden="true" className="landing-step-number">
                  {index + 1}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
          <p className="landing-step-note">ไม่ต้องติดตั้งแอป ใช้มือถือเครื่องเดียวพอ</p>
        </section>

        <section aria-labelledby="photo-title" className="event-photo">
          <div className="event-photo-copy">
            <p className="landing-kicker">บรรยากาศในงาน</p>
            <h2 id="photo-title">ภาพจากตลาดนัดชุมนุม</h2>
          </div>
          <p className="event-photo-empty">ยังไม่มีภาพจากงาน</p>
        </section>
      </main>
    </>
  );
}
