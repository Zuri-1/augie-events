// The ink band at the top of every screen (DESIGN.md §3):
// logo or back arrow, uppercase title, at most ONE action icon,
// then optional extra rows (a sub line, tabs) passed as children.

import Link from "next/link";
import { CaretLeft } from "@phosphor-icons/react/ssr";
import { Logo } from "@/components/shell/Logo";
import { WIDE } from "@/components/ui/blocks";

export function ScreenHeader({
  title,
  backHref,
  action,
  sub,
  children,
}: {
  title: string;
  backHref?: string;
  action?: React.ReactNode;
  sub?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="shrink-0 bg-ink px-5 pt-[18px] pb-3.5 text-paper lg:px-10 lg:pt-12 lg:pb-0">
      <div className={`${WIDE} flex flex-col gap-3 lg:gap-5`}>
      <div className="relative flex items-center gap-2.5">
        {backHref ? (
          <BackLink href={backHref} />
        ) : (
          // The sidebar already shows the logo on desktop.
          <span className="lg:hidden">
            <Logo width={36} priority />
          </span>
        )}
        <h1 className="grow font-display text-title font-bold uppercase lg:text-[56px] lg:leading-[56px]">{title}</h1>
        {action}
      </div>
      {sub && <p className="-mt-1.5 text-meta text-soft lg:-mt-3 lg:text-base">{sub}</p>}
      {children}
      {/* Breathing room under the title when there are no tabs on laptops */}
      {!children && <div aria-hidden className="hidden lg:block lg:h-5" />}
      </div>
    </header>
  );
}

export function BackLink({ href }: { href: string }) {
  return (
    <Link href={href} aria-label="Back" className="-ml-2.5 flex size-11 shrink-0 items-center text-paper">
      <CaretLeft size={22} aria-hidden />
    </Link>
  );
}

/** The single action icon in a header. */
export function HeaderIconButton({
  label,
  children,
  onClick,
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-11 shrink-0 items-center justify-center text-paper"
    >
      {children}
    </button>
  );
}
