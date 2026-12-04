import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/src/lib/db";
import { Admin } from "@/src/models";
import { setSession } from "@/src/lib/auth";
import { recordAudit } from "@/src/lib/audit";
import { getRequestContext } from "@/src/lib/request-context";
import { startTiming } from "@/src/lib/timing";

export async function POST(req: Request) {
  const timing = startTiming("admin-login");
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
  timing.mark("db-connected");
  const admin = (await Admin.findOne({ username })
    .select("username role isActive passwordHash")
    .lean()) as {
    _id: { toString(): string };
    username: string;
    role: string;
    isActive?: boolean;
    passwordHash: string;
  } | null;
  timing.mark("user-loaded");

  const passwordMatches = admin?.passwordHash
    ? await bcrypt.compare(password, admin.passwordHash)
    : false;
  timing.mark("password-verified");
  if (
    !admin ||
    admin.isActive === false ||
    admin.role !== "SUPER_ADMIN" ||
    !passwordMatches
  ) {
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  }
  void recordAudit(
    { role: "SUPER_ADMIN", username },
    {
      action: "admin.login.succeeded",
      targetType: "admin",
      targetId: admin._id.toString(),
      targetLabel: username,
      summary: "เข้าสู่ระบบผู้ดูแลสำเร็จ",
    },
    getRequestContext(req),
  );
  await setSession({
    role: "SUPER_ADMIN",
    id: admin._id.toString(),
    username,
  });
  timing.finish();
  return NextResponse.json({ ok: true });
}
