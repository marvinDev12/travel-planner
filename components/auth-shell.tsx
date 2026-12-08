import Link from "next/link";

import { AuthScene } from "@/components/scenes/auth-scene";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative grid min-h-svh max-lg:grid-rows-[200px_1fr] bg-background lg:grid-cols-2">
      <section className="relative flex h-[200px] items-end p-6 text-white lg:h-auto lg:p-12">
        <AuthScene />
        <p className="relative hidden max-w-md font-display text-5xl font-bold leading-tight drop-shadow-sm lg:block">
          Plan the trip. Keep the budget.
        </p>
      </section>
      <section className="flex items-start justify-center p-6 lg:items-center lg:p-12">
        <div className="flex w-full max-w-[420px] flex-col gap-6">
          <Link href="/" className="flex min-h-11 items-center font-display text-lg font-bold">
            Travel Planner
          </Link>
          <div className="flex flex-col gap-2 max-lg:contents">
            {/* On mobile the title is lifted over the scene strip above. */}
            <h1 className="font-display text-3xl font-bold max-lg:absolute max-lg:left-6 max-lg:right-6 max-lg:top-[200px] max-lg:-translate-y-full max-lg:pb-6 max-lg:text-white max-lg:drop-shadow-sm">
              {title}
            </h1>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
