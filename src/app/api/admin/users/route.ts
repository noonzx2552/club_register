import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { recordAudit } from "@/src/lib/audit";
import { getRequestContext } from "@/src/lib/request-context";
import { Admin } from "@/src/models";

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function GET() {
  const currentSession = await session("SUPER_ADMIN");
  if (!currentSession) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  await connectDB();
  const admins = await Admin.find()
    .select("username role isActive createdAt")
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json(admins);
}

export async function POST(request: Request) {
  const currentSession = await session("SUPER_ADMIN");
  if (!currentSession) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("username" in body) ||
    !("password" in body) ||
    typeof body.username !== "string" ||
    typeof body.password !== "string"
  ) {
    return NextResponse.json(
      { error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" },
      { status: 400 },
    );
  }

  const username = body.username.trim();
  const password = body.password;
  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
    return NextResponse.json(
      { error: "ชื่อผู้ใช้ต้องยาว 3–32 ตัว และใช้ a-z, 0-9, จุด, ขีดกลาง หรือขีดล่าง" },
      { status: 400 },
    );
  }
  if (password.length < 12 || password.length > 128) {
    return NextResponse.json(
      { error: "รหัสผ่านต้องมีความยาว 12–128 ตัวอักษร" },
      { status: 400 },
    );
  }

  await connectDB();
  try {
    const admin = await Admin.create({
      username,
      passwordHash: await bcrypt.hash(password, 12),
      role: "SUPER_ADMIN",
    });
    await recordAudit(
      currentSession,
      {
        action: "admin.created",
        targetType: "admin",
        targetId: String(admin._id),
        targetLabel: username,
        summary: "เพิ่มผู้ดูแลระบบ",
      },
      getRequestContext(request),
    );
    return NextResponse.json(
      {
        _id: admin._id,
        username: admin.username,
        role: admin.role,
        isActive: admin.isActive,
        createdAt: admin.createdAt,
      },
      { status: 201 },
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json({ error: "ชื่อผู้ใช้นี้มีอยู่แล้ว" }, { status: 409 });
    }
    throw error;
  }
}
