import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";
import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "ghost" | "lemon";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-dragon-fire text-snow hover:bg-dragon-fire/90",
  secondary: "border border-midnight-3 bg-midnight-2 text-snow hover:border-dragon-fire/60",
  ghost: "text-snow-dim hover:bg-midnight-2 hover:text-snow",
  lemon: "bg-lemon text-midnight hover:bg-lemon/90"
};

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export function ButtonLink({
  className,
  variant = "primary",
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: ButtonVariant;
}) {
  return (
    <Link
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
