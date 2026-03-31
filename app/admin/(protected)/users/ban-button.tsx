"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function BanButton({
  userId,
  isBanned,
}: {
  userId: number;
  isBanned: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const toggle = () => {
    startTransition(async () => {
      await fetch(`/api/admin/users/${userId}/ban`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ban: !isBanned }),
      });
      router.refresh();
    });
  };

  return (
    <Button
      variant={isBanned ? "outline" : "destructive"}
      size="sm"
      disabled={isPending}
      onClick={toggle}
    >
      {isBanned ? "Unban" : "Ban"}
    </Button>
  );
}
