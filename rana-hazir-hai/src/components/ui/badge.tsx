import { ReactNode } from "react";

export function Badge({ children, variant = "default" }: { children: ReactNode; variant?: "default" | "outline" | "success" | "warning" | "danger"; }) {
  const base = "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium";
  const variants: Record<typeof variant, string> = {
    default: "bg-zinc-900 text-white",
    outline: "border border-zinc-300 text-zinc-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-rose-100 text-rose-700",
  } as const;

  return <span className={`${base} ${variants[variant]}`}>{children}</span>;
}
