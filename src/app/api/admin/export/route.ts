import { NextResponse } from "next/server";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { recordAudit } from "@/src/lib/audit";
import { Registration } from "@/src/models";
export async function GET() {
  const s = await session("SUPER_ADMIN");
  if (!s || s.role !== "SUPER_ADMIN")
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await connectDB();
  const rows = await Registration.find().populate("boothId", "name").lean();
  await recordAudit(s, {
    action: "registrations.exported",
    targetType: "registrations",
    summary: "ส่งออกข้อมูลการลงทะเบียนเป็น CSV",
  });
  const csv = [
    "booth,studentId,fullName,classroom,checkedInAt",
    ...rows.map((r: any) =>
      [r.boothId?.name, r.studentId, r.fullName, r.classroom, r.checkedInAt]
        .map((x: any) => JSON.stringify(x ?? ""))
        .join(","),
    ),
  ].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=club-fair.csv",
    },
  });
}
