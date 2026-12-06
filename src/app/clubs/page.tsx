import { LinkButton } from "@cloudflare/kumo/components/button";
import EmptyState from "@/src/components/EmptyState";
import PageHeader from "@/src/components/PageHeader";
import { connectDB } from "@/src/lib/db";
import { Booth } from "@/src/models";

type ClubCard = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
};

export const dynamic = "force-dynamic";

export default async function ClubsPage() {
  await connectDB();
  const clubs = (await Booth.find({ isActive: true })
    .sort({ name: 1 })
    .select("name slug description")
    .lean()) as unknown as ClubCard[];

  return (
    <>
      <PageHeader>
        <LinkButton href="/" size="sm" variant="ghost">
          หน้าหลัก
        </LinkButton>
        <LinkButton href="/guide" size="sm" variant="ghost">
          วิธีใช้งาน
        </LinkButton>
      </PageHeader>
      <main className="page-content page-main" id="main-content">
        <div className="page-heading">
          <span className="eyebrow">รายชื่อชุมนุม</span>
          <h1>ชุมนุมที่เปิดรับเข้าร่วม</h1>
          <p>เลือกชุมนุมที่สนใจเพื่อดูรายละเอียดและเริ่มลงทะเบียน</p>
        </div>
        {clubs.length ? (
          <section aria-label="รายชื่อชุมนุม" className="grid three clubs-grid">
            {clubs.map((club) => (
              <article className="card club-card" key={club._id}>
                <h2>{club.name}</h2>
                <p>{club.description || "ยังไม่มีคำอธิบายจากเจ้าของชุมนุม"}</p>
                <LinkButton
                  href={`/r/${club.slug}`}
                  size="base"
                  variant="outline"
                >
                  ดูรายละเอียด
                </LinkButton>
              </article>
            ))}
          </section>
        ) : (
          <EmptyState>ยังไม่มีชุมนุมที่เปิดใช้งาน</EmptyState>
        )}
      </main>
    </>
  );
}
