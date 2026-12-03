import Link from "next/link";
import { ArrowRight, Sparkle } from "@phosphor-icons/react/ssr";
import PageHeader from "@/src/components/PageHeader";
import LogoutButton from "@/src/components/LogoutButton";
import { connectDB } from "@/src/lib/db";
import { session } from "@/src/lib/auth";
import { Booth } from "@/src/models";

type BoothPageProps = {
  params: { boothSlug: string };
};

export default async function BoothPage({ params }: BoothPageProps) {
  await connectDB();
  const booth = (await Booth.findOne({
    slug: params.boothSlug,
    isActive: true,
  }).lean()) as {
    name: string;
    slug: string;
    description?: string;
    themeColor?: string;
  } | null;
  const studentSession = await session("STUDENT");

  if (!booth) {
    return (
      <>
        <PageHeader>
          {studentSession ? (
            <LogoutButton role="STUDENT" redirectTo="/student/login" />
          ) : null}
        </PageHeader>
        <main className="page-content narrow page-main">
          <section className="card">
            <span className="eyebrow">ไม่พบข้อมูลซุ้ม</span>
            <h1>ลิงก์นี้อาจไม่ถูกต้อง</h1>
            <p className="muted">ซุ้มอาจปิดรับลงทะเบียนหรือ QR Code นี้หมดอายุแล้ว</p>
            <Link className="btn primary" href="/">
              กลับหน้าหลัก
            </Link>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <PageHeader>
        {studentSession ? (
          <LogoutButton role="STUDENT" redirectTo="/student/login" />
        ) : null}
      </PageHeader>
      <main className="page-content narrow page-main">
        <section
          className="card"
          style={{ borderTop: `5px solid ${booth.themeColor || "#2563eb"}` }}
        >
          <span className="tag">
            <Sparkle aria-hidden="true" size={15} weight="duotone" /> CLUB FAIR
          </span>
          <h1
            style={{ margin: "18px 0 8px", fontSize: "clamp(30px, 5vw, 42px)" }}
          >
            {booth.name}
          </h1>
          <p className="muted" style={{ lineHeight: 1.8 }}>
            {booth.description || "มาร่วมทำความรู้จักและเป็นส่วนหนึ่งของชุมนุมเรา"}
          </p>
          <div
            style={{
              margin: "22px 0",
              padding: 16,
              borderRadius: 14,
              color: "#4d5870",
              background: "#f6f7fb",
              fontSize: 13,
              lineHeight: 1.7,
            }}
          >
            ดู PIN 6 หลักจากหน้าจอเจ้าของซุ้มก่อนเริ่มลงทะเบียน
          </div>
          <Link
            className="btn primary full"
            href={
              studentSession
                ? `/check-in?booth=${encodeURIComponent(booth.slug)}`
                : `/student/login?next=${encodeURIComponent(
                    `/check-in?booth=${booth.slug}`,
                  )}`
            }
          >
            {studentSession ? "กรอก PIN เพื่อเช็กอิน" : "เข้าสู่ระบบเพื่อเช็กอิน"}{" "}
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
        </section>
      </main>
    </>
  );
}
