import mongoose, { type Model } from "mongoose";
import bcrypt from "bcryptjs";
import { Admin, Booth } from "../src/models/index.js";

async function main() {
  try {
    const uri = process.env.MONGODB_URI;
    if (process.env.NODE_ENV === "production" && !uri) {
      throw new Error("Set MONGODB_URI before seeding production");
    }
    await mongoose.connect(uri || "mongodb://localhost:27017/club_fair");

    const isProduction = process.env.NODE_ENV === "production";
    const adminUsername =
      process.env.ADMIN_USERNAME || (isProduction ? "" : "admin");
    const adminPassword =
      process.env.ADMIN_PASSWORD || (isProduction ? "" : "change-me-now");
    if (!adminUsername || !adminPassword) {
      throw new Error(
        "Set ADMIN_USERNAME and ADMIN_PASSWORD before seeding production",
      );
    }
    if (isProduction && adminPassword.length < 12) {
      throw new Error(
        "Production ADMIN_PASSWORD must be at least 12 characters",
      );
    }

    type AdminModel = Model<Record<string, unknown>>;
    await (Admin as unknown as AdminModel).findOneAndUpdate(
      { username: adminUsername },
      {
        username: adminUsername,
        passwordHash: await bcrypt.hash(adminPassword, 12),
        role: "SUPER_ADMIN",
        isActive: true,
      },
      { upsert: true, setDefaultsOnInsert: true },
    );

    if (!isProduction || process.env.SEED_DEMO_BOOTH === "true") {
      const ownerHash = await bcrypt.hash("booth1234", 12);
      type BoothModel = Model<Record<string, unknown>>;
      await (Booth as unknown as BoothModel).findOneAndUpdate(
        { slug: "demo" },
        {
          name: "ชุมนุมสาธิต",
          slug: "demo",
          description: "ซุ้มตัวอย่างสำหรับทดสอบระบบ",
          themeColor: "#2563eb",
          ownerUsername: "demo",
          ownerPasswordHash: ownerHash,
          isActive: true,
        },
        { upsert: true },
      );
    }

    console.log("Seed complete.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
