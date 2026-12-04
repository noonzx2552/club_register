import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { session, setSession } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { Student } from "@/src/models";
import { rateLimit } from "@/src/lib/redis";
import { recordAudit } from "@/src/lib/audit";
import { getRequestContext } from "@/src/lib/request-context";
import { startTiming } from "@/src/lib/timing";

export async function GET() {
  const currentSession = await session("STUDENT");
  if (!currentSession?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  await connectDB();
  const student = (await Student.findOne({
    _id: currentSession.id,
    isActive: true,
  })
    .select("studentId fullName classroom")
    .lean()) as {
    studentId: string;
    fullName: string;
    classroom: string;
  } | null;

  if (!student) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    studentId: student.studentId,
    fullName: student.fullName,
    classroom: student.classroom,
  });
}

export async function POST(request: Request) {
  const timing = startTiming("student-login");
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("studentId" in body) ||
    !("password" in body) ||
    typeof body.studentId !== "string" ||
    typeof body.password !== "string" ||
    !body.studentId.trim() ||
    !body.password
  ) {
    return NextResponse.json(
      { error: "กรุณากรอกรหัสนักเรียนและรหัสผ่าน" },
      { status: 400 },
    );
  }

  const studentId = body.studentId.trim();
  const password = body.password;

  const allowed = await rateLimit(`student-login:${studentId}`);
  timing.mark("rate-limit");
  if (!allowed) {
    return NextResponse.json(
      { error: "เข้าสู่ระบบไม่สำเร็จหลายครั้ง กรุณารอ 1 นาที" },
      { status: 429 },
    );
  }

  await connectDB();
  timing.mark("db-connected");
  const student = (await Student.findOne({
    studentId,
    isActive: true,
  })
    .select("studentId fullName classroom passwordHash")
    .lean()) as {
    _id: { toString(): string };
    studentId: string;
    fullName: string;
    classroom: string;
    passwordHash: string;
  } | null;
  timing.mark("user-loaded");

  if (!student || !(await bcrypt.compare(password, student.passwordHash))) {
    timing.mark("password-verified");
    return NextResponse.json(
      { error: "รหัสนักเรียนหรือรหัสผ่านไม่ถูกต้อง" },
      { status: 401 },
    );
  }
  timing.mark("password-verified");

  await setSession({
    role: "STUDENT",
    id: String(student._id),
    username: student.studentId,
    studentId: student.studentId,
    fullName: student.fullName,
    classroom: student.classroom,
  });
  void recordAudit(
    { role: "STUDENT", username: studentId },
    {
      action: "student.login.succeeded",
      targetType: "student",
      targetId: String(student._id),
      targetLabel: student.fullName,
      summary: "นักเรียนเข้าสู่ระบบสำเร็จ",
    },
    getRequestContext(request),
  );
  timing.finish();
  return NextResponse.json({ ok: true });
}
