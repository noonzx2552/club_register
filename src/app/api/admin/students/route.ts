import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { recordAudit } from "@/src/lib/audit";
import { getRequestContext } from "@/src/lib/request-context";
import { Student } from "@/src/models";

export async function GET() {
  const currentSession = await session("SUPER_ADMIN");
  if (!currentSession) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  await connectDB();
  const students = await Student.find()
    .select("studentId fullName classroom isActive createdAt")
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json(students);
}

export async function POST(request: Request) {
  const currentSession = await session("SUPER_ADMIN");
  if (!currentSession) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { studentId, fullName, classroom, password } = await request.json();
  if (
    typeof studentId !== "string" ||
    typeof fullName !== "string" ||
    typeof classroom !== "string" ||
    typeof password !== "string" ||
    !studentId.trim() ||
    !fullName.trim() ||
    !classroom.trim() ||
    password.length < 8
  ) {
    return NextResponse.json(
      { error: "กรอกข้อมูลให้ครบ และตั้งรหัสผ่านอย่างน้อย 8 ตัวอักษร" },
      { status: 400 },
    );
  }

  await connectDB();
  try {
    const student = await Student.create({
      studentId: studentId.trim(),
      fullName: fullName.trim(),
      classroom: classroom.trim(),
      passwordHash: await bcrypt.hash(password, 12),
    });
    await recordAudit(
      currentSession,
      {
        action: "student.created",
        targetType: "student",
        targetId: String(student._id),
        targetLabel: "บัญชีนักเรียน",
        summary: "สร้างบัญชีนักเรียน",
      },
      getRequestContext(request),
    );
    return NextResponse.json(
      {
        _id: student._id,
        studentId: student.studentId,
        fullName: student.fullName,
        classroom: student.classroom,
        isActive: student.isActive,
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { error: "รหัสนักเรียนนี้มีบัญชีอยู่แล้ว" },
        { status: 409 },
      );
    }
    throw error;
  }
}
