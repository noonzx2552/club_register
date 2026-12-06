import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/db";
import { session } from "@/src/lib/auth";
import { Booth, Registration, Student } from "@/src/models";
import { validPin, rateLimit } from "@/src/lib/redis";
import { recordAudit } from "@/src/lib/audit";
import { getRequestContext } from "@/src/lib/request-context";
export async function POST(req: Request) {
  const currentSession = await session("STUDENT");
  if (!currentSession?.id)
    return NextResponse.json(
      { error: "กรุณาเข้าสู่ระบบนักเรียนก่อน" },
      { status: 401 },
    );

  const { slug, pin } = await req.json();
  if (
    typeof slug !== "string" ||
    !slug ||
    typeof pin !== "string" ||
    !/^\d{6}$/.test(pin)
  )
    return NextResponse.json(
      { error: "กรุณาสแกน QR ซุ้มและกรอก PIN 6 หลักให้ครบถ้วน" },
      { status: 400 },
    );

  await connectDB();
  const student = await Student.findOne({
    _id: currentSession.id,
    isActive: true,
  })
    .select("studentId fullName classroom")
    .lean<{
      studentId: string;
      fullName: string;
      classroom: string;
    } | null>();
  if (!student)
    return NextResponse.json(
      { error: "ไม่พบบัญชีนักเรียนที่ใช้งานได้ กรุณาเข้าสู่ระบบใหม่" },
      { status: 401 },
    );

  if (!(await rateLimit(student.studentId)))
    return NextResponse.json(
      { error: "ลองผิดเกินกำหนด กรุณารอ 1 นาที" },
      { status: 429 },
    );

  const b = await Booth.findOne({ slug, isActive: true })
    .select("_id name")
    .lean<{ _id: unknown; name: string } | null>();
  if (!b)
    return NextResponse.json(
      { error: "ไม่พบซุ้มนี้หรือซุ้มปิดรับลงทะเบียน" },
      { status: 404 },
    );
  if (!(await validPin(String(b._id), pin)))
    return NextResponse.json(
      { error: "PIN ไม่ถูกต้องหรือหมดอายุแล้ว" },
      { status: 400 },
    );
  try {
    await Registration.create({
      boothId: b._id,
      studentId: student.studentId,
      fullName: student.fullName,
      classroom: student.classroom,
    });
    await recordAudit(
      { role: "STUDENT", username: "นักเรียน" },
      {
        action: "checkin.created",
        targetType: "booth",
        targetId: String(b._id),
        targetLabel: b.name,
        summary: "มีการลงทะเบียนใหม่",
      },
      getRequestContext(req),
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    )
      return NextResponse.json(
        { error: "คุณลงทะเบียนซุ้มนี้ไปแล้ว" },
        { status: 409 },
      );
    throw error;
  }
}
