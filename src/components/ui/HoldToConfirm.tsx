"use client";

// Hold to confirm: for actions that can't be undone (removing a person or a
// post). You press and hold; a red bar fills the button, and the action only
// happens when it's full. Let go early and nothing happens.
// SlideAway wraps a list row so it slides up and closes the gap when removed.

import { useEffect, useRef, useState } from "react";

const HOLD_MS = 900;

export function HoldToConfirm({
  label,
  onConfirm,
  className = "",
}: {
  label: string;
  onConfirm: () => void;
  className?: string;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const start = () => {
    if (timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      onConfirm();
    }, HOLD_MS);
  };
  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  useEffect(() => cancel, []);

  return (
    <button
      type="button"
      aria-label={`${label}. Press and hold to confirm.`}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
      // Keyboard: hold Enter or Space.
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => (e.key === "Enter" || e.key === " ") && cancel()}
      className={`relative overflow-hidden px-2 py-1 font-semibold text-alert select-none touch-none ${className}`}
    >
      {/* The fill. It grows while you hold and snaps back if you let go. */}
      <span
        aria-hidden
        className="absolute inset-0 origin-left bg-alert-tint"
        style={{
          transform: `scaleX(${holding ? 1 : 0})`,
          transition: `transform ${holding ? HOLD_MS : 150}ms ${holding ? "linear" : "ease-out"}`,
        }}
      />
      <span className="relative">{holding ? "Keep holding" : label}</span>
    </button>
  );
}

/** Wrap a row; when `leaving` turns true it slides up, then calls onGone. */
export function SlideAway({
  leaving,
  onGone,
  children,
}: {
  leaving: boolean;
  onGone: () => void;
  children: React.ReactNode;
}) {
  const done = useRef(false);
  const finish = () => {
    if (done.current) return;
    done.current = true;
    onGone();
  };
  // Backup in case the browser can't animate the height and never reports
  // the end of the slide.
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(finish, 450);
    return () => clearTimeout(t);
  });
  return (
    <div
      className="grid transition-[grid-template-rows,opacity,transform] duration-300 ease-out"
      style={{
        gridTemplateRows: leaving ? "0fr" : "1fr",
        opacity: leaving ? 0 : 1,
        transform: leaving ? "translateY(-12px)" : "none",
      }}
      onTransitionEnd={(e) => {
        if (leaving && e.propertyName === "grid-template-rows") finish();
      }}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
