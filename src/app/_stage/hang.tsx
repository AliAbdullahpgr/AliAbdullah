"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Something hung from a strap. It swings when the pointer brushes past it. */
export function Hang({
  children,
  strap = 90,
  className = "",
}: {
  children: ReactNode;
  strap?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let angle = 0;
    let speed = 0;
    let frame = 0;
    let last = 0;
    let px: number | null = null;
    let pt = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      speed += (-38 * angle - 1.5 * speed) * dt;
      angle += speed * dt;
      el.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      if (Math.abs(angle) > 0.02 || Math.abs(speed) > 0.05)
        frame = requestAnimationFrame(tick);
      else {
        frame = 0;
        el.style.transform = "";
      }
    };
    const push = (by: number) => {
      speed = Math.max(-34, Math.min(34, speed + by));
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (px !== null) {
        const dt = Math.max(e.timeStamp - pt, 4);
        const vx = (e.clientX - px) / dt;
        if (dt < 120 && Math.abs(vx) > 0.15) push(-vx * 2.6);
      }
      px = e.clientX;
      pt = e.timeStamp;
    };
    const leave = () => (px = null);
    // Arrives with a little sway, as if it had just been hung up.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        push(strap % 2 ? 9 : -9);
        seen.disconnect();
      },
      { threshold: 0.25 },
    );
    seen.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strap]);

  return (
    <div
      ref={ref}
      className={`hang ${className}`}
      style={{ "--strap": `${strap}px` } as React.CSSProperties}
    >
      <span className="hang-strap" aria-hidden="true">
        <i />
      </span>
      {children}
    </div>
  );
}
