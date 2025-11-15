'use client';

import Link from "next/link";
import { GiPotionBall } from "react-icons/gi";

export function SiteHeader() {
  return (
    <header className="pointer-events-none fixed top-4 left-0 right-0 z-30 flex justify-center">
      <Link
        href="/"
        className="glass-panel pointer-events-auto flex max-w-full flex-wrap items-center gap-2 rounded-full px-4 py-2 text-xs font-medium tracking-tight shadow-md sm:text-sm"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0f46e1] text-lg text-white shadow-sm shadow-blue-600/50">
          <GiPotionBall />
        </span>
        <span className="sm:hidden">Herbology planner</span>
        <span className="hidden sm:inline">
          Bloobs Adventure Idle Herbology planner
        </span>
      </Link>
    </header>
  );
}
