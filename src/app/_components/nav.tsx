"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  ["/projects", "Work"],
  ["/writing", "Writing"],
  ["/chat", "Chat"],
] as const;

export function Nav() {
  const path = usePathname();
  return (
    <header className="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Link href="/" className="top-name">
        Ali <span>Abdullah</span>
        <em>ali.breaks.ai</em>
      </Link>
      <nav aria-label="Main">
        {ITEMS.map(([href, label]) => (
          <Link
            href={href}
            key={href}
            aria-current={path?.startsWith(href) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
        <a href={path === "/writing/2026" ? "/#contact" : "#contact"}>
          Contact
        </a>
      </nav>
    </header>
  );
}
