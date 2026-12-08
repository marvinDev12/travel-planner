import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// For an icon-only control: the control carries aria-label, the tip repeats it for sighted users.
export const iconActionClass = cn(
  buttonVariants({ variant: "outline", size: "icon" }),
  "group/tip relative size-8 cursor-pointer rounded-lg",
);

// shortcut: CSS-only tooltip, Escape does not dismiss it; use Radix Tooltip if that is needed.
export function IconTip({ text }: { text: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none invisible absolute bottom-full right-0 z-10 mb-2 whitespace-nowrap rounded-lg bg-foreground px-2 py-1 text-xs font-semibold text-background group-hover/tip:visible group-focus-visible/tip:visible"
    >
      {text}
    </span>
  );
}
