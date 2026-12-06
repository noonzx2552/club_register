import { NextResponse } from "next/server";
import { session, setSession } from "@/src/lib/auth";
import { getPin, rotatePin } from "@/src/lib/redis";
import { recordAudit } from "@/src/lib/audit";
import { connectDB } from "@/src/lib/db";
import { Booth } from "@/src/models";
export async function GET() {
  const s = await session("BOOTH_OWNER");
  if (!s || s.role !== "BOOTH_OWNER" || !s.id)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let boothName = s.boothName;
  let boothSlug = s.boothSlug;
  if (!boothName || !boothSlug) {
    await connectDB();
    const booth = await Booth.findById(s.id)
      .select("name slug")
      .lean<{ name: string; slug: string } | null>();
    boothName = booth?.name || boothName || s.username;
    boothSlug = booth?.slug || boothSlug || "";
    await setSession({ ...s, boothName, boothSlug });
  }
  return NextResponse.json({ ...(await getPin(s.id)), boothName, boothSlug });
}
export async function POST() {
  const s = await session("BOOTH_OWNER");
  if (!s || s.role !== "BOOTH_OWNER" || !s.id)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const pin = await rotatePin(s.id);
  await recordAudit(s, {
    action: "booth.pin.rotated",
    targetType: "booth",
    targetId: s.id,
    targetLabel: s.username,
    summary: "เจ้าของซุ้มสุ่ม PIN ใหม่",
  });
  return NextResponse.json(pin);
}
