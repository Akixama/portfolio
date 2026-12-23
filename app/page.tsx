import Image from "next/image";
import Link from "next/link";
import { Stack } from "@/components/Stack";
import { Fill } from "@/components/Fill";
import { DECK, PROJECTS } from "@/lib/projects";
import { monthLabel, word } from "@/lib/format";

export default function Home() {
  const rest = PROJECTS.filter((p) => !DECK.includes(p));

  return (
    <>
      <section className="h">
        <div className="h-text">
          <h1>
            I&rsquo;m Aki, <span>a full stack</span> <span>developer.</span>
          </h1>
          <p>That&rsquo;s the stack. Go on, knock it over.</p>
        </div>
        <Stack />
      </section>

      <section className="me">
        <Fill>
          My name is Alli Anjolaoluwa. Everyone calls me Aki. In June I was reading the Rust book.
          Since then I&rsquo;ve built <Link href="/work/becoming">a program people pay for</Link>,{" "}
          <Link href="/work/shelter-rock">a church&rsquo;s whole website</Link> and{" "}
          <Link href="/work/salvo">a chain with a block every ten milliseconds</Link>. I make the
          part you touch and everything underneath it.
        </Fill>
        <Link href="/about" className="go">
          How the six months went
        </Link>
      </section>

      <section className="deck" aria-label="Selected work">
        {DECK.map((p, i) => (
          <article
            className="dk"
            key={p.slug}
            style={{ "--i": i, background: p.color, color: p.on } as React.CSSProperties}
          >
            <header className="dk-top">
              <h2>{p.name}</h2>
              <span>{monthLabel(p.shipped)}</span>
            </header>
            <div className="dk-body">
              <div className="dk-words">
                <p>{p.line}</p>
                <div className="dk-links">
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener"
                      className="dk-btn"
                      style={{ background: p.on, color: p.color }}
                    >
                      Open {p.name}
                    </a>
                  )}
                  <Link href={`/work/${p.slug}`} className="go">
                    How it works
                  </Link>
                </div>
              </div>
              <Link href={`/work/${p.slug}`} className="dk-pic" tabIndex={-1} aria-hidden="true">
                <Image src={p.art!.src} alt="" fill sizes="(max-width: 860px) 92vw, 58vw" style={{ objectPosition: p.art!.position }} />
              </Link>
            </div>
          </article>
        ))}
      </section>

      <p className="under">
        Under those, {word(rest.length)} more:{" "}
        {rest.map((p, i) => (
          <span key={p.slug}>
            <Link href={`/work/${p.slug}`}>{p.name}</Link>
            {i < rest.length - 2 ? ", " : i === rest.length - 2 ? " and " : "."}
          </span>
        ))}
      </p>
    </>
  );
}
