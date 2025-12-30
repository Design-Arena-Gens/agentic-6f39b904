import { ReactNode } from "react";

export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white/70 shadow-sm backdrop-blur-sm transition hover:shadow-md">
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode; }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 p-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-900">{title}</h3>
        {subtitle ? (
          <p className="text-sm text-zinc-500">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function CardContent({ children }: { children: ReactNode }) {
  return <div className="p-6">{children}</div>;
}

export function CardFooter({ children }: { children: ReactNode }) {
  return <div className="border-t border-zinc-100 bg-zinc-50/50 p-6">{children}</div>;
}
