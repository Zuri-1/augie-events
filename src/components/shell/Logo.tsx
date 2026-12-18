// The official Augie Vikings logo (public/logo.png).
// DESIGN.md §6: never redraw, retype or recolor it. The file is 1280 × 1525,
// so height = width × 1.19.

import Image from "next/image";

export function Logo({ width = 36, priority = false }: { width?: number; priority?: boolean }) {
  return (
    <Image
      src="/logo.png"
      alt="Augie Vikings logo"
      width={width}
      height={Math.round(width * 1.19)}
      className="shrink-0 object-contain"
      priority={priority}
    />
  );
}
