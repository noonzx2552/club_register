import { NextResponse } from "next/server";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { Registration } from "@/src/models";
export async function GET() {
  const s = await session("BOOTH_OWNER");
  if (!s || s.role !== "BOOTH_OWNER" || !s.id)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await connectDB();
  return NextResponse.json(
    await Registration.find({ boothId: s.id }).sort({ checkedInAt: -1 }).lean(),
  );
}
