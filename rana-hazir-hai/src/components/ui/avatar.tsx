import { shortName } from "@/lib/utils";

interface AvatarProps {
  name: string;
  variant?: "indigo" | "emerald" | "amber" | "rose" | "slate";
}

const palette: Record<Required<AvatarProps>["variant"], string> = {
  indigo: "bg-indigo-100 text-indigo-700",
  emerald: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-700",
  slate: "bg-slate-100 text-slate-700",
};

export function Avatar({ name, variant = "slate" }: AvatarProps) {
  return (
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${palette[variant]}`}
      aria-hidden
    >
      {shortName(name)}
    </div>
  );
}
