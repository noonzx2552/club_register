import { NextResponse } from "next/server";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { AuditLog } from "@/src/models";

const pageSize = 50;

export async function GET(request: Request) {
  const currentSession = await session("SUPER_ADMIN");
  if (!currentSession) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const requestedPage = Number(
    new URL(request.url).searchParams.get("page") || "1",
  );
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  await connectDB();
  const [logs, total] = await Promise.all([
    AuditLog.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    AuditLog.countDocuments(),
  ]);
  return NextResponse.json({
    logs,
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
