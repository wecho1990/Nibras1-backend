"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function ApproveButton({
  tutorId,
  isApproved,
}: {
  tutorId: number;
  isApproved: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const toggle = () => {
    startTransition(async () => {
      await fetch(`/api/admin/tutors/${tutorId}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approve: !isApproved }),
      });
      router.refresh();
    });
  };

  return (
    <Button
      variant={isApproved ? "outline" : "default"}
      size="sm"
      disabled={isPending}
      onClick={toggle}
    >
      {isApproved ? "Revoke" : "Approve"}
    </Button>
  );
}
