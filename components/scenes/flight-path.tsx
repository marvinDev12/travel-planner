import { useId } from "react";

import airplane from "@/components/scenes/airplane-3d.png";
import flying from "@/components/scenes/airplane-animated.webp";

interface FlightPathProps {
  viewBox: string;
  route: string;
  /** Direction arrows: [x, y, heading in degrees] at points on the route. */
  arrows: readonly (readonly [number, number, number])[];
  /** Where the still plane sits under reduced motion. */
  rest: readonly [number, number];
  /** Plane width in viewBox units; the line and arrows scale with it. */
  size: number;
  className: string;
}

// The animated plane following a dashed route, nose first.
export function FlightPath({ viewBox, route, arrows, rest, size, className }: FlightPathProps) {
  // Next keeps visited pages mounted, so a fixed id could repeat.
  const id = useId();
  const unit = size / 72;
  // The emoji points up and to the right; turning it 45deg makes its nose follow the route.
  const plane = { x: -size / 2, y: -size / 2, width: size, height: size, transform: "rotate(45)" };
  return (
    <svg viewBox={viewBox} fill="none" className={className}>
      <path id={id} d={route} stroke="white" strokeWidth={3 * unit} strokeDasharray={`${2 * unit} ${10 * unit}`} strokeLinecap="round" />
      {arrows.map(([x, y, angle]) => (
        <path
          key={`${x}-${y}`}
          d="M-6 -8 L6 0 L-6 8"
          transform={`translate(${x} ${y}) rotate(${angle}) scale(${unit})`}
          stroke="white"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {/* SMIL and animated images ignore the reduced-motion CSS, so that case gets a still plane. */}
      <g className="motion-reduce:hidden">
        <image href={flying.src} {...plane} />
        <animateMotion dur="18s" repeatCount="indefinite" rotate="auto">
          <mpath href={`#${id}`} />
        </animateMotion>
      </g>
      <g transform={`translate(${rest[0]} ${rest[1]})`} className="hidden motion-reduce:block">
        <image href={airplane.src} {...plane} />
      </g>
    </svg>
  );
}
