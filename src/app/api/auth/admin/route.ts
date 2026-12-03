import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/src/lib/db";
import { Admin } from "@/src/models";
import { setSession } from "@/src/lib/auth";
import { recordAudit } from "@/src/lib/audit";
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }
  if (
    !body ||
    typeof body !== "object" ||
    !("username" in body) ||
    !("password" in body) ||
    typeof body.username !== "string" ||
    typeof body.password !== "string" ||
    !body.username.trim() ||
    !body.password
  ) {
    return NextResponse.json(
      { error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" },
      { status: 400 },
    );
  }

  const username = body.username.trim();
  const password = body.password;
  await connectDB();
  const a = await Admin.findOne({ username });
  const passwordMatches = a?.passwordHash
    ? await bcrypt.compare(password, a.passwordHash)
    : false;
  if (
    !a ||
    a.isActive === false ||
    a.role !== "SUPER_ADMIN" ||
    !passwordMatches
  ) {
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  }
  await recordAudit(
    { role: "SUPER_ADMIN", username },
    {
      action: "admin.login.succeeded",
      targetType: "admin",
      targetId: String(a._id),
      targetLabel: username,
      summary: "เข้าสู่ระบบผู้ดูแลสำเร็จ",
    },
  );
  await setSession({
    role: "SUPER_ADMIN",
    id: String(a._id),
    username,
  });
  return NextResponse.json({ ok: true });
}
