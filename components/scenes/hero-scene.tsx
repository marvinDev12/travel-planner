import { Plane } from "lucide-react";

import { washGradient } from "@/components/page-wash";

const CLOUD =
  "M20 50 Q20 30 42 32 Q50 12 76 22 Q96 14 104 36 Q124 38 120 54 Z";

function Cloud({ className, style }: { className: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 140 70" className={className} style={style} fill="white" fillOpacity={0.9}>
      <path d={CLOUD} />
    </svg>
  );
}

const WAVE_BACK =
  "M0 60 Q100 20 200 60 T400 60 T600 60 T800 60 T1000 60 T1200 60 T1400 60 T1600 60 V150 H0Z";
const WAVE_FRONT =
  "M0 90 Q100 55 200 90 T400 90 T600 90 T800 90 T1000 90 T1200 90 T1400 90 T1600 90 V150 H0Z";

// Decorative only: fills its parent, carries no text, and stops under prefers-reduced-motion.
export function HeroScene() {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${washGradient}`}>
      <svg viewBox="-60 -60 120 120" className="absolute right-2 top-[68px] size-14 animate-sun sm:right-[6%] sm:top-16 sm:size-24 lg:size-32">
        <g stroke="#FFB000" strokeWidth={5} strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={0} y1={-38} x2={0} y2={-52} transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <circle r={30} fill="#FFB000" />
      </svg>
      <Cloud className="absolute left-0 top-10 w-32 animate-drift" style={{ animationDelay: "-8s" }} />
      <Cloud
        className="absolute left-0 top-28 w-20 animate-drift"
        style={{ animationDuration: "55s", animationDelay: "-30s" }}
      />
      <Plane className="absolute left-0 top-36 size-9 animate-fly text-primary" />
      <svg viewBox="0 0 1600 150" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-28 w-[200%] animate-wave lg:h-36">
        <path d={WAVE_BACK} className="fill-[#2FA38F]" />
        <path d={WAVE_FRONT} className="fill-primary" />
      </svg>
    </div>
  );
}
