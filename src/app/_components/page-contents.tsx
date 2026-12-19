"use client";

import { useEffect, useState } from "react";

interface Entry {
  id: string;
  text: string;
}

/** Lists the h2 headings inside `.prose` and marks the one being read. */
export function PageContents() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const headings = [
      ...document.querySelectorAll<HTMLHeadingElement>(".prose h2"),
    ];
    headings.forEach((heading, index) => {
      heading.id ||= `section-${index + 1}`;
    });
    setEntries(
      headings.map((h) => ({ id: h.id, text: h.textContent ?? "" })),
    );

    const observer = new IntersectionObserver(
      (seen) => {
        const top = seen.find((entry) => entry.isIntersecting);
        if (top) setCurrent(top.target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="contents" aria-label="On this page">
      <ul>
        {entries.map((entry) => (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              aria-current={entry.id === current ? "location" : undefined}
            >
              {entry.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
