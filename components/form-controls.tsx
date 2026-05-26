import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  children
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-snow">{label}</span>
      {children}
      {hint ? <span className="block text-xs text-snow-dim">{hint}</span> : null}
    </label>
  );
}

export function inputClass(className?: string) {
  return cn(
    "w-full rounded-lg border border-midnight-3 bg-midnight px-3 py-2.5 text-sm text-snow outline-none transition placeholder:text-snow-dimmer focus:border-dragon-fire/70",
    className
  );
}

export function SummaryRail({ children }: { children: React.ReactNode }) {
  return (
    <aside className="rounded-xl border border-midnight-3 bg-midnight-2 p-5 lg:sticky lg:top-24 lg:self-start">
      {children}
    </aside>
  );
}

export function SummaryLine({
  label,
  value,
  strong = false
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-snow-dim">{label}</span>
      <span className={cn("money text-snow", strong && "font-semibold text-dragon-fire")}>{value}</span>
    </div>
  );
}
