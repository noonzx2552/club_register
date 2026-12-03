import { NextResponse } from "next/server";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { Booth, Registration } from "@/src/models";

export async function GET() {
  const currentSession = await session("SUPER_ADMIN");
  if (!currentSession || currentSession.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  await connectDB();
  const [totalBooths, activeBooths, totalRegistrations, popularBooths] =
    await Promise.all([
      Booth.countDocuments(),
      Booth.countDocuments({ isActive: true }),
      Registration.countDocuments(),
      Registration.aggregate([
        { $group: { _id: "$boothId", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: Booth.collection.name,
            localField: "_id",
            foreignField: "_id",
            as: "booth",
          },
        },
        { $unwind: "$booth" },
        { $project: { _id: 0, name: "$booth.name", count: 1 } },
      ]),
    ]);

  return NextResponse.json({
    totalBooths,
    activeBooths,
    totalRegistrations,
    popularBooths,
  });
}
