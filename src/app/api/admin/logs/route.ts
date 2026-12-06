import { NextResponse } from "next/server";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { AuditLog } from "@/src/models";

const pageSize = 50;
const areas = ["all", "admin", "booth", "student", "registration"] as const;
type LogArea = (typeof areas)[number];

function areaFilter(area: LogArea) {
  switch (area) {
    case "admin":
      return { action: /^admin\./ };
    case "booth":
      return { action: /^booth\./ };
    case "student":
      return { action: /^student\./ };
    case "registration":
      return { action: { $in: ["checkin.created", "registrations.exported"] } };
    default:
      return {};
  }
}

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
  const requestedArea = new URL(request.url).searchParams.get("area");
  const area = areas.includes(requestedArea as LogArea)
    ? (requestedArea as LogArea)
    : "all";
  const filter = areaFilter(area);
  const requestedSort = new URL(request.url).searchParams.get("sort");
  const sortDirection = requestedSort === "oldest" ? 1 : -1;

  await connectDB();
  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: sortDirection, _id: sortDirection })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);
  return NextResponse.json({
    logs,
    page,
    area,
    sort: sortDirection === 1 ? "oldest" : "newest",
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
