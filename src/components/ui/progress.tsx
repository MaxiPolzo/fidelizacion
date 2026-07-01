"use client";

import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <ProgressPrimitive.Root
      className={cn("h-3 overflow-hidden rounded-full bg-stone-200", className)}
      value={value}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-emerald-600 transition-all"
        style={{ width: `${Math.max(0, Math.min(value, 100))}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
