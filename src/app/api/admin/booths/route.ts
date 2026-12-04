import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { recordAudit } from "@/src/lib/audit";
import { getRequestContext } from "@/src/lib/request-context";
import { Booth } from "@/src/models";

function isDuplicateKeyError(error: unknown): error is { code: number } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function GET() {
  const currentSession = await session("SUPER_ADMIN");
  if (!currentSession || currentSession.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  await connectDB();
  const booths = await Booth.find()
    .select("-ownerPasswordHash")
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json(booths);
}

export async function POST(request: Request) {
  const currentSession = await session("SUPER_ADMIN");
  if (!currentSession || currentSession.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const data = await request.json();
  await connectDB();
  try {
    const booth = await Booth.create({
      ...data,
      ownerPasswordHash: data.ownerPassword
        ? await bcrypt.hash(data.ownerPassword, 12)
        : undefined,
    });
    const { ownerPasswordHash: _ownerPasswordHash, ...safeBooth } =
      booth.toObject();
    await recordAudit(
      currentSession,
      {
        action: "booth.created",
        targetType: "booth",
        targetId: String(booth._id),
        targetLabel: booth.name,
        summary: "สร้างซุ้มใหม่",
      },
      getRequestContext(request),
    );
    return NextResponse.json(safeBooth);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json(
        { error: "Slug ซุ้มหรือชื่อผู้ใช้เจ้าของซุ้มนี้ถูกใช้แล้ว" },
        { status: 409 },
      );
    }
    throw error;
  }
}
