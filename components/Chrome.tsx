"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShipBadge } from "./Indicators";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/log", label: "Ship log" },
  { href: "/about", label: "About" },
];

function LogoMark() {
  return (
    <svg className="logo-mark" width="22" height="16" viewBox="0 0 22 16" fill="none" aria-hidden="true">
      <path d="M0 2.5C5 2.5 8 7 13 7" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
      <path d="M0 6C5 6 8 7 13 7" stroke="var(--accent)" strokeWidth="1" opacity="0.7" />
      <path d="M0 13.5C5 13.5 8 7 13 7" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
      <path d="M0 10C5 10 8 7 13 7" stroke="var(--accent)" strokeWidth="1" opacity="0.7" />
      <path d="M13 7H22" stroke="var(--accent-hi)" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="13" cy="7" r="2" fill="var(--accent-hi)" />
    </svg>
  );
}

export function Header({
  workCount,
  shipLabel,
  shipMoving,
}: {
  workCount: number;
  shipLabel: string;
  shipMoving: boolean;
}) {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="header">
      <div className="wrap header-in">
        <Link href="/" className="logo" aria-label="Aki, home">
          <LogoMark />
          Aki
        </Link>

        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>
              {n.label}
              {n.href === "/work" && <span className="count">{workCount}</span>}
            </Link>
          ))}
        </nav>

        <div className="header-right">
          <span className="hide-sm">
            <ShipBadge label={shipLabel} moving={shipMoving} />
          </span>
          <Link
            href="https://github.com/Akixama"
            target="_blank"
            rel="noopener"
            className="chip"
            aria-label="GitHub"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.37C3.8 14.3 3.33 12.9 3.33 12.9c-.36-.93-.89-1.18-.89-1.18-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.23 1.88.88 2.34.67.07-.52.28-.88.51-1.08-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.01.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.11.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.19c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
            </svg>
            <span className="hide-sm">GitHub</span>
          </Link>
          <Link href="/contact" className="btn btn-accent">
            Get in touch
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Footer({ asOf, live }: { asOf: string; live: boolean }) {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div>
          <div style={{ color: "var(--text-2)" }}>Aki — Alli Anjolaoluwa</div>
          <div style={{ marginTop: 4 }}>
            Full stack and onchain. Lagos, Nigeria.
          </div>
          <div className="mono" style={{ marginTop: 10, fontSize: 12 }}>
            {live ? "Numbers read live from GitHub" : "Numbers as of"}{" "}
            {new Date(asOf).toLocaleString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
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
