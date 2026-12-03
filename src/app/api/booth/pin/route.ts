import { NextResponse } from "next/server";
import { session } from "@/src/lib/auth";
import { getPin, rotatePin } from "@/src/lib/redis";
import { recordAudit } from "@/src/lib/audit";
export async function GET() {
  const s = await session("BOOTH_OWNER");
  if (!s || s.role !== "BOOTH_OWNER" || !s.id)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await getPin(s.id));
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
