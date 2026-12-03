import { redirect } from "next/navigation";
import { session } from "@/src/lib/auth";

export default async function AdminPage() {
  const currentSession = await session("SUPER_ADMIN");
  redirect(currentSession ? "/admin/dashboard" : "/admin/login");
}
