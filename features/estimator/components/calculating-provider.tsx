"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { CalculatingScreen } from "./calculating-screen";

// Deliberate delay so the loading messages can be read.
const MIN_LOADING_MS = 6000;

const Calculating = createContext<{ start: (url: string) => void; ready: () => void } | null>(null);

function useCalculatingContext() {
  const context = useContext(Calculating);
  if (!context) throw new Error("CalculatingProvider is missing");
  return context;
}

export const useCalculating = () => ({ start: useCalculatingContext().start });

// Rendered by the plan page: its effect runs once the budget is on screen.
export function PlanReady() {
  const { ready } = useCalculatingContext();
  useEffect(ready, [ready]);
  return null;
}

// Lives above both routes, so the screen stays up while the home page gives way to the plan.
export function CalculatingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [plan, setPlan] = useState<{ url: string; pushed: boolean } | null>(null);

  useEffect(() => {
    if (!plan || plan.pushed) return;
    const timer = setTimeout(() => {
      router.push(plan.url);
      setPlan({ ...plan, pushed: true });
    }, MIN_LOADING_MS);
    return () => clearTimeout(timer);
  }, [plan, router]);

  useEffect(() => {
    const cancel = () => setPlan(null);
    window.addEventListener("popstate", cancel);
    return () => window.removeEventListener("popstate", cancel);
  }, []);

  const actions = useMemo(
    () => ({
      start: (url: string) => setPlan({ url, pushed: false }),
      ready: () => setPlan((current) => (current?.pushed ? null : current)),
    }),
    [],
  );

  return (
    <Calculating value={actions}>
      {children}
      {plan && <CalculatingScreen onCancel={() => setPlan(null)} />}
    </Calculating>
  );
}
