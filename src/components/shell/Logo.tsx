// LOGO SLOT — the official Augie Vikings logo.
// Drop the file at /public/logo.png and it shows up automatically.
// Until then, a plain gray placeholder labeled "LOGO" is shown.
// DESIGN.md §6: never redraw, retype or recolor the logo.

import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";

const hasLogo = existsSync(path.join(process.cwd(), "public", "logo.png"));

export function Logo({ size = 40 }: { size?: number }) {
  if (hasLogo) {
    return (
      <Image
        src="/logo.png"
        alt="Augie Vikings logo"
        width={size}
        height={size}
        className="object-contain"
        priority
      />
    );
  }
  return (
    <div
      aria-hidden
      style={{ width: size, height: size }}
      className="flex items-center justify-center bg-slate/20 text-[10px] font-semibold text-slate"
    >
      LOGO
    </div>
  );
}
