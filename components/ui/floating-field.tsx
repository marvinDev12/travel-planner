import * as React from "react";

import { cn } from "@/lib/utils";

const FloatingField = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<"input"> & { label: string }
>(({ className, label, id, ...props }, ref) => {
  const autoId = React.useId();
  const inputId = id ?? autoId;
  return (
    <div className="relative">
      <input
        id={inputId}
        ref={ref}
        placeholder=" "
        className={cn(
          "peer h-[60px] w-full rounded-[18px] border border-input bg-card px-4 pb-2 pt-6 text-base transition-all hover:border-foreground/40 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[5px] focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
      <label
        htmlFor={inputId}
        className="pointer-events-none absolute left-4 top-2 text-xs font-semibold text-muted-foreground transition-all peer-placeholder-shown:top-[18px] peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-primary"
      >
        {label}
      </label>
    </div>
  );
});
FloatingField.displayName = "FloatingField";

export { FloatingField };
