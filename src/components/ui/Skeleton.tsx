// Skeleton screen: the shape of a page in flat gray blocks, shown for the
// split second while the real page loads. It matches the real layout (ink
// header, poster, rows) so nothing jumps when the content arrives, and the
// content then fades in over it (the "handoff", see .handoff in globals.css).
// Today the sample pages load almost instantly; this matters more once real
// events come from the database.

import { WIDE } from "./blocks";

const Bar = ({ className }: { className: string }) => <div className={`animate-pulse ${className}`} />;

export function PageSkeleton({ poster = true }: { poster?: boolean }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex grow flex-col">
      <div className="shrink-0 bg-ink px-5 pt-[18px] pb-3.5 lg:px-10 lg:pt-12 lg:pb-6">
        <div className={`${WIDE} flex flex-col gap-4`}>
          <Bar className="h-8 w-48 bg-paper/10 lg:h-14 lg:w-96" />
          <div className="flex gap-5">
            <Bar className="h-4 w-10 bg-paper/10" />
            <Bar className="h-4 w-12 bg-paper/10" />
            <Bar className="h-4 w-14 bg-paper/10" />
          </div>
        </div>
      </div>
      <div className="px-5 pt-4 lg:px-10 lg:pt-10">
        <div className={`${WIDE} flex flex-col gap-4`}>
          {poster && <Bar className="h-[214px] bg-mist lg:h-[360px] lg:max-w-[calc(100%-368px)]" />}
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-4 py-2">
              <Bar className="h-[74px] w-12 shrink-0 bg-mist" />
              <div className="flex grow flex-col justify-center gap-2">
                <Bar className="h-3 w-24 bg-mist" />
                <Bar className="h-5 w-3/4 bg-mist" />
                <Bar className="h-3 w-1/2 bg-mist" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
