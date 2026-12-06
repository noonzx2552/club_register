import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/src/lib/db";
import { Booth } from "@/src/models";
import { setSession } from "@/src/lib/auth";
import { recordAudit } from "@/src/lib/audit";
import { getRequestContext } from "@/src/lib/request-context";
import { startTiming } from "@/src/lib/timing";

export async function POST(req: Request) {
  const timing = startTiming("booth-login");
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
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
  const booth = (await Booth.findOne({
    ownerUsername: username,
    isActive: true,
  })
    .select("name slug ownerUsername ownerPasswordHash")
    .lean()) as {
    _id: { toString(): string };
    name: string;
    slug: string;
    ownerUsername: string;
    ownerPasswordHash?: string;
  } | null;
  timing.mark("user-loaded");

  if (
    !booth ||
    !booth.ownerPasswordHash ||
    !(await bcrypt.compare(password, booth.ownerPasswordHash))
  ) {
    timing.mark("password-verified");
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  }
  timing.mark("password-verified");

  await setSession({
    role: "BOOTH_OWNER",
    id: booth._id.toString(),
    username: booth.ownerUsername,
    boothName: booth.name,
    boothSlug: booth.slug,
  });
  void recordAudit(
    { role: "BOOTH_OWNER", username },
    {
      action: "booth.login.succeeded",
      targetType: "booth",
      targetId: booth._id.toString(),
      targetLabel: username,
      summary: "เจ้าของซุ้มเข้าสู่ระบบสำเร็จ",
    },
    getRequestContext(req),
  );
  timing.finish();
  return NextResponse.json({ ok: true });
}
