"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/log", label: "Ship log" },
  { href: "/contact", label: "Contact" },
];

/** A crescent: a bone disc with the ground cut out of it. Nothing else on the site is round. */
function LogoMark() {
  return (
    <svg className="logo-mark" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <mask id="aki-crescent">
        <rect width="18" height="18" fill="black" />
        <circle cx="9" cy="9" r="8" fill="white" />
        <circle cx="13.2" cy="6.4" r="6.4" fill="black" />
      </mask>
      <rect width="18" height="18" fill="var(--text)" mask="url(#aki-crescent)" />
    </svg>
  );
}

export function Header() {
  const path = usePathname();

  return (
    <header className="header">
      <div className="wrap header-in">
        <Link href="/" className="logo" aria-label="Aki, home">
          <LogoMark />
          Aki
        </Link>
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
