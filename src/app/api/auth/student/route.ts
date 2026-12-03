import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { session, setSession } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { Student } from "@/src/models";
import { rateLimit } from "@/src/lib/redis";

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
  const { studentId, password } = await request.json();
  if (
    typeof studentId !== "string" ||
    typeof password !== "string" ||
    !studentId.trim() ||
    !password
  ) {
    return NextResponse.json(
      { error: "กรุณากรอกรหัสนักเรียนและรหัสผ่าน" },
      { status: 400 },
    );
  }

  const allowed = await rateLimit(`student-login:${studentId.trim()}`);
  if (!allowed) {
    return NextResponse.json(
      { error: "เข้าสู่ระบบไม่สำเร็จหลายครั้ง กรุณารอ 1 นาที" },
      { status: 429 },
    );
  }

  await connectDB();
  const student = await Student.findOne({
    studentId: studentId.trim(),
    isActive: true,
  });
  if (!student || !(await bcrypt.compare(password, student.passwordHash))) {
    return NextResponse.json(
      { error: "รหัสนักเรียนหรือรหัสผ่านไม่ถูกต้อง" },
      { status: 401 },
    );
  }

  await setSession({
    role: "STUDENT",
    id: String(student._id),
    username: student.studentId,
    studentId: student.studentId,
    fullName: student.fullName,
    classroom: student.classroom,
  });
  return NextResponse.json({ ok: true });
}
