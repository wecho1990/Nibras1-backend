"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function SettingRow({
  settingKey,
  value,
  description,
}: {
  settingKey: string;
  value: string;
  description?: string;
}) {
  const [val, setVal] = useState(value);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const save = () => {
    startTransition(async () => {
      await fetch(`/api/admin/settings/${settingKey}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: val }),
      });
      router.refresh();
    });
  };

  return (
    <div className="p-4 flex items-center gap-4">
      <div className="flex-1">
        <p className="font-mono text-sm font-medium">{settingKey}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <Input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        className="w-56 h-8 text-sm"
      />
      <Button size="sm" disabled={isPending || val === value} onClick={save}>
        Save
      </Button>
    </div>
  );
}
