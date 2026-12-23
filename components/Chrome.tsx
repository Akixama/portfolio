"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitch } from "./ThemeSwitch";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/log", label: "Ship log" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const path = usePathname();

  return (
    <header className="header">
      <div className="wrap header-in">
        <div className="logo">
          <ThemeSwitch />
          <Link href="/" aria-label="Aki, home">
            Aki
          </Link>
        </div>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={path.startsWith(n.href) ? "page" : undefined}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer({ asOf, live }: { asOf: string; live: boolean }) {
  return (
    <footer className="footer">
      <div className="wrap foot-top">
        <Link href="/contact" className="foot-big">
          What are we building?
        </Link>
      </div>
      <div className="wrap footer-in">
        <div>
          <div>Alli Anjolaoluwa, Aki</div>
          <div>
            {live ? "Numbers read live from GitHub" : "Numbers as of"}{" "}
            {new Date(asOf).toLocaleString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              // Fixed, so the server and the browser print the same words.
              timeZone: "UTC",
            })}{" "}
            UTC
          </div>
        </div>
        <div className="footer-links">
          <Link href="/work">Work</Link>
          <Link href="/log">Ship log</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <a href="https://github.com/Akixama" target="_blank" rel="noopener">
            GitHub
          </a>
          <a href="mailto:allianjola@gmail.com">Email</a>
        </div>
      </div>
    </footer>
  );
}
