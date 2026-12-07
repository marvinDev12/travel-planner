import Image from "next/image";

import airplane from "@/components/scenes/airplane-3d.png";
import sun from "@/components/scenes/sun-3d.png";

// Decorative only: a sunset for the auth screens. Fills its parent, no text.
export function AuthScene() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#ffb36b] via-[#ff6f59] to-[#ff6f59]">
      <Image src={sun} alt="" loading="eager" className="absolute left-[40%] top-1/4 size-28 animate-sun max-lg:left-auto max-lg:right-4 max-lg:top-2 max-lg:size-20" />
      <svg viewBox="0 0 140 70" className="absolute left-0 top-10 w-32 animate-drift" fill="white" fillOpacity={0.85}>
        <path d="M20 50 Q20 30 42 32 Q50 12 76 22 Q96 14 104 36 Q124 38 120 54 Z" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-primary from-60% to-transparent lg:hidden" />
      <Image src={airplane} alt="" loading="eager" className="absolute left-0 top-16 size-9 animate-fly" />
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 200 Q100 180 200 200 T400 195 V300 H0Z" className="fill-primary" />
      </svg>
    </div>
  );
}
