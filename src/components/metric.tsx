import { LucideIcon } from "lucide-react";

export function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-stone-500">{label}</span>
        <Icon className="size-4 text-emerald-700" />
      </div>
      <strong className="mt-2 block text-2xl text-stone-950">{value}</strong>
    </div>
  );
}
