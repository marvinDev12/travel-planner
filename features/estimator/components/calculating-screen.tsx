"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { washGradient } from "@/components/page-wash";
import airplane from "@/components/scenes/airplane-3d.png";
import { cn } from "@/lib/utils";

const MESSAGES = [
  "Checking exchange rates…",
  "Pricing your stay…",
  "Adding food and transport…",
  "Totalling in pesos…",
];
const MESSAGE_MS = 1500;

// A modal <dialog> blocks the page behind it; Escape closes it.
export function CalculatingScreen({ onCancel }: { onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    const timer = setInterval(
      () => setStep((n) => Math.min(n + 1, MESSAGES.length - 1)),
      MESSAGE_MS,
    );
    return () => {
      clearInterval(timer);
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="calculating-title"
      // After close, so focus is back on Estimate first. Still open means effects re-ran.
      onClose={(event) => {
        if (!event.currentTarget.open) onCancel();
      }}
      className={cn("m-0 h-dvh max-h-none w-screen max-w-none select-none text-foreground", washGradient)}
    >
      <div className="flex h-full flex-col items-center justify-center gap-6 p-6 text-center">
        <Image src={airplane} alt="" loading="eager" className="size-24 animate-bob" />
        <p id="calculating-title" className="sr-only">
          Calculating your budget
        </p>
        <p aria-hidden className="font-display text-2xl font-bold">
          {MESSAGES[step]}
        </p>
      </div>
    </dialog>
  );
}
