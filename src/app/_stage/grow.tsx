"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Marks its child once it has been seen, so CSS can let the type gain weight. */
export function Grow({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.dataset.wait = "1";
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        delete el.dataset.wait;
        seen.disconnect();
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <article ref={ref} className={className}>
      {children}
    </article>
  );
}
