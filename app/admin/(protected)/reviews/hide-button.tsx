"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function HideReviewButton({
  reviewId,
  isHidden,
}: {
  reviewId: number;
  isHidden: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const toggle = () => {
    startTransition(async () => {
      await fetch(`/api/admin/reviews`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reviewId, hidden: !isHidden }),
      });
      router.refresh();
    });
  };

  return (
    <Button
      variant={isHidden ? "outline" : "destructive"}
      size="sm"
      disabled={isPending}
      onClick={toggle}
    >
      {isHidden ? "Unhide" : "Hide"}
    </Button>
  );
}
