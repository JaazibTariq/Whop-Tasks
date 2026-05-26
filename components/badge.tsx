import { cn } from "@/lib/utils";

type BadgeTone = "default" | "fire" | "lemon" | "muted";

const tones: Record<BadgeTone, string> = {
  default: "border-midnight-3 bg-midnight-2 text-snow-dim",
  fire: "border-dragon-fire/25 bg-dragon-fire/10 text-dragon-fire",
  lemon: "border-lemon/25 bg-lemon/15 text-lemon",
  muted: "border-midnight-3 bg-midnight-3 text-snow-dim"
};

export function Badge({
  children,
  tone = "default",
  className
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}
