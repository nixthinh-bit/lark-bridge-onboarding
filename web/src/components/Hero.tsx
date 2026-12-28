import type { ReactNode } from "react";

/** The opening of the list page: what this is, and the one main action. */
export function Hero({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-3">
      <div>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight">{title}</h1>
        <p className="mt-2 text-on-bg-muted">{hint}</p>
      </div>
      {children}
    </div>
  );
}
