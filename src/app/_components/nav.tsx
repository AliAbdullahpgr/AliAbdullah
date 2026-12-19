"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/projects", label: "Work" },
  { href: "/writing", label: "Writing" },
  { href: "/chat", label: "Chat" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="nav">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <nav className="wrap" aria-label="Main">
        <Link href="/" className="brand">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <use href="#tile-star" />
          </svg>
          Ali Abdullah
        </Link>
        <ul>
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname.startsWith(href) ? "page" : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
