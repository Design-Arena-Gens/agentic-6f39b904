import { ButtonHTMLAttributes } from "react";

const variants = {
  primary:
    "inline-flex items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600",
  ghost:
    "inline-flex items-center justify-center rounded-full border border-transparent px-4 py-2 text-sm font-semibold text-zinc-600 transition hover:border-zinc-300 hover:bg-white",
  outline:
    "inline-flex items-center justify-center rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50",
  subtle:
    "inline-flex items-center justify-center rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700",
} as const;

type VariantKey = keyof typeof variants;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: VariantKey;
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return <button className={`${variants[variant]} ${className}`} {...props} />;
}
