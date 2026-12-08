import Image from "next/image";

import { washGradient } from "@/components/page-wash";
import airplane from "@/components/scenes/airplane-3d.png";
import flying from "@/components/scenes/airplane-animated.webp";
import sun from "@/components/scenes/sun-3d.png";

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

// A sideways S around the headline, with one round loop in the empty space to its left.
const ROUTE =
  "M-400 245 C-160 245 90 195 210 195 C240 195 265 170 265 140 C265 110 240 85 210 85 " +
  "C180 85 155 110 155 140 C155 170 180 195 210 195 C290 195 300 40 600 40 " +
  "C900 40 890 225 1090 225 C1250 225 1400 190 1600 170";

// Direction arrows: [x, y, heading in degrees] at points on the route.
const ARROWS = [[210, 195, 0], [210, 85, 180], [600, 40, 0], [882, 132, 38], [1090, 225, 0]] as const;

// The emoji points up and to the right; turning it 45deg makes its nose follow the route.
const PLANE = { x: -36, y: -36, width: 72, height: 72, transform: "rotate(45)" };

function Flight() {
  return (
    <svg viewBox="0 0 1200 260" fill="none" className="absolute inset-x-0 top-12 mx-auto w-full max-w-[1200px] overflow-visible">
      <path id="flight-route" d={ROUTE} stroke="white" strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" />
      {ARROWS.map(([x, y, angle]) => (
        <path key={`${x}-${y}`} d="M-6 -8 L6 0 L-6 8" transform={`translate(${x} ${y}) rotate(${angle})`} stroke="white" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* SMIL and animated images ignore the reduced-motion CSS, so that case gets a still plane. */}
      <g className="motion-reduce:hidden">
        <image href={flying.src} {...PLANE} />
        <animateMotion dur="18s" repeatCount="indefinite" rotate="auto">
          <mpath href="#flight-route" />
        </animateMotion>
      </g>
      <g transform="translate(600 40)" className="hidden motion-reduce:block">
        <image href={airplane.src} {...PLANE} />
      </g>
    </svg>
  );
}

// Decorative only: fills its parent, carries no text, and stops under prefers-reduced-motion.
export function HeroScene() {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${washGradient}`}>
      <Image src={sun} alt="" loading="eager" className="absolute right-2 top-[68px] size-14 animate-sun sm:right-[6%] sm:top-16 sm:size-24 lg:size-32" />
      <Cloud className="absolute left-0 top-10 w-32 animate-drift" style={{ animationDelay: "-8s" }} />
      <Cloud
        className="absolute left-0 top-28 w-20 animate-drift"
        style={{ animationDuration: "55s", animationDelay: "-30s" }}
      />
      <Flight />
      <svg viewBox="0 0 1600 150" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-28 w-[200%] animate-wave lg:h-36">
        <path d={WAVE_BACK} className="fill-[#2FA38F]" />
        <path d={WAVE_FRONT} className="fill-primary" />
      </svg>
    </div>
  );
}
