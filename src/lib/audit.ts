import { connectDB } from "@/src/lib/db";
import { AuditLog } from "@/src/models";

type AuditActor = {
  role: string;
  username?: string;
};

type AuditEvent = {
  action: string;
  targetType: string;
  targetId?: string;
  targetLabel?: string;
  summary: string;
};

export async function recordAudit(actor: AuditActor, event: AuditEvent) {
  await connectDB();
  await AuditLog.create({
    actorRole: actor.role,
    actorUsername: actor.username?.slice(0, 80) || "",
    action: event.action,
    targetType: event.targetType,
    targetId: event.targetId,
    targetLabel: event.targetLabel?.slice(0, 120),
    summary: event.summary.slice(0, 240),
  }).catch((error: unknown) => {
    console.error("Failed to write audit log", error);
  });
}
