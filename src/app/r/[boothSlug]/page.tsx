import { LinkButton } from "@cloudflare/kumo/components/button";
import { Sparkle } from "@phosphor-icons/react/ssr";
import PageHeader from "@/src/components/PageHeader";
import LogoutButton from "@/src/components/LogoutButton";
import { connectDB } from "@/src/lib/db";
import { session } from "@/src/lib/auth";
import { Booth } from "@/src/models";

type BoothPageProps = {
  params: Promise<{ boothSlug: string }>;
};

export default async function BoothPage({ params }: BoothPageProps) {
  const { boothSlug } = await params;
  await connectDB();
  const booth = (await Booth.findOne({
    slug: boothSlug,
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
        <main className="page-content narrow page-main" id="main-content">
          <section className="card">
            <span className="eyebrow">ไม่พบข้อมูลซุ้ม</span>
            <h1>ลิงก์นี้อาจไม่ถูกต้อง</h1>
            <p className="muted">ซุ้มอาจปิดรับลงทะเบียนหรือ QR Code นี้หมดอายุแล้ว</p>
            <LinkButton href="/" size="lg" variant="primary">
              กลับหน้าหลัก
            </LinkButton>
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
      <main className="page-content narrow page-main" id="main-content">
        <section
          className="card booth-landing"
          style={{ borderTop: `5px solid ${booth.themeColor || "#2563eb"}` }}
        >
          <span className="tag">
            <Sparkle aria-hidden="true" size={15} weight="duotone" /> CLUB FAIR
          </span>
          <h1 className="booth-landing-title">{booth.name}</h1>
          <p className="muted booth-landing-copy">
            {booth.description || "มาร่วมทำความรู้จักและเป็นส่วนหนึ่งของชุมนุมเรา"}
          </p>
          <div className="pin-notice">
            ดู PIN 6 หลักจากหน้าจอเจ้าของซุ้มก่อนเริ่มลงทะเบียน
          </div>
          <LinkButton
            className="full"
            href={
              studentSession
                ? `/check-in?booth=${encodeURIComponent(booth.slug)}`
                : `/student/login?next=${encodeURIComponent(
                    `/check-in?booth=${booth.slug}`,
                  )}`
            }
            size="lg"
            variant="primary"
          >
            {studentSession ? "กรอก PIN เพื่อลงทะเบียน" : "เข้าสู่ระบบเพื่อลงทะเบียน"}
          </LinkButton>
        </section>
      </main>
    </>
  );
}
