import { NextResponse } from "next/server";
import { session } from "@/src/lib/auth";
import { connectDB } from "@/src/lib/db";
import { Booth, Registration, Student } from "@/src/models";

type PopulatedRegistration = {
  _id: { toString(): string };
  checkedInAt: Date;
  boothId: { name: string; slug: string } | null;
};

export async function GET() {
  const currentSession = await session("STUDENT");
  if (!currentSession?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  await connectDB();
  const student = await Student.findOne({
    _id: currentSession.id,
    isActive: true,
  })
    .select("studentId")
    .lean<{ studentId: string } | null>();
  if (!student) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const registrations = await Registration.find({
    studentId: student.studentId,
  })
    .select("boothId checkedInAt")
    .populate<{ boothId: PopulatedRegistration["boothId"] }>(
      "boothId",
      "name slug",
    )
    .sort({ checkedInAt: -1 })
    .lean<PopulatedRegistration[]>();

  return NextResponse.json(
    registrations.map((registration) => ({
      id: registration._id.toString(),
      boothName: registration.boothId?.name || "ซุ้มที่เช็กอิน",
      boothSlug: registration.boothId?.slug || "",
      checkedInAt: registration.checkedInAt.toISOString(),
    })),
  );
}
