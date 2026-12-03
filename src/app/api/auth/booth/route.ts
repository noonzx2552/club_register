import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/src/lib/db";
import { Booth } from "@/src/models";
import { setSession } from "@/src/lib/auth";
export async function POST(req: Request) {
  const { username, password } = await req.json();
  await connectDB();
  const b = await Booth.findOne({ ownerUsername: username, isActive: true });
  if (
    !b ||
    !b.ownerPasswordHash ||
    !(await bcrypt.compare(password, b.ownerPasswordHash))
  )
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  await setSession({
    role: "BOOTH_OWNER",
    id: String(b._id),
    username: b.ownerUsername,
  });
  return NextResponse.json({ ok: true });
}
