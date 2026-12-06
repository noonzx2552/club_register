import mongoose, { Schema } from "mongoose";
const boothSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true, required: true },
    description: String,
    themeColor: { type: String, default: "#7c3aed" },
    ownerUsername: { type: String, unique: true, sparse: true },
    ownerPasswordHash: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const adminSchema = new Schema(
  {
    username: { type: String, unique: true, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["SUPER_ADMIN"],
      default: "SUPER_ADMIN",
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const studentSchema = new Schema(
  {
    studentId: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    classroom: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const regSchema = new Schema({
  boothId: { type: Schema.Types.ObjectId, ref: "Booth", required: true },
  studentId: { type: String, required: true },
  fullName: String,
  classroom: String,
  checkedInAt: { type: Date, default: Date.now },
});
regSchema.index({ boothId: 1, studentId: 1 }, { unique: true });
regSchema.index({ boothId: 1, checkedInAt: -1 });
regSchema.index({ studentId: 1, checkedInAt: -1 });
const auditLogSchema = new Schema(
  {
    actorRole: { type: String, required: true },
    actorUsername: { type: String, default: "" },
    action: { type: String, required: true },
    targetType: { type: String, required: true },
    targetId: String,
    targetLabel: String,
    ipAddress: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    browser: { type: String, default: "" },
    device: { type: String, default: "" },
    summary: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
auditLogSchema.index({ createdAt: -1, _id: -1 });
export const Booth =
  mongoose.models.Booth || mongoose.model("Booth", boothSchema);
export const Admin =
  mongoose.models.Admin || mongoose.model("Admin", adminSchema);
export const Student =
  mongoose.models.Student || mongoose.model("Student", studentSchema);
export const Registration =
  mongoose.models.Registration || mongoose.model("Registration", regSchema);
export const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
