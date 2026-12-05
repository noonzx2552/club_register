"use client";

import { useState } from "react";
import { Button } from "@cloudflare/kumo/components/button";
import { useRouter } from "next/navigation";

type SessionRole = "SUPER_ADMIN" | "BOOTH_OWNER" | "STUDENT";

type LogoutButtonProps = {
  role: SessionRole;
  redirectTo: string;
};

export default function LogoutButton({ role, redirectTo }: LogoutButtonProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function logout() {
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) throw new Error("ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง");

      router.replace(redirectTo);
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "เชื่อมต่อระบบไม่ได้ กรุณาลองอีกครั้ง",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        className="logout-button"
        disabled={busy}
        loading={busy}
        onClick={logout}
        size="sm"
        type="button"
        variant="ghost"
      >
        {busy ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
      </Button>
      {error ? (
        <span className="logout-error" role="alert">
          {error}
        </span>
      ) : null}
    </>
  );
}
