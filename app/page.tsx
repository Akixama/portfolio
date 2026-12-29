import Link from "next/link";
import { Stack } from "@/components/Stack";
import { Deck } from "@/components/Deck";
import { Fill } from "@/components/Fill";
import { DECK, PROJECTS } from "@/lib/projects";
import { word } from "@/lib/format";

export default function Home() {
  const rest = PROJECTS.filter((p) => !DECK.includes(p));

  return (
    <>
      <section className="h">
        <div className="h-text">
          <h1>
            I&rsquo;m Aki, <span>a full stack</span> <span>developer.</span>
          </h1>
          <p>That&rsquo;s the stack. Open one, or knock it over.</p>
        </div>
        <Stack />
      </section>

      <section className="me">
        <Fill>
          My name is Alli Anjolaoluwa. Everyone calls me Aki. In June I was reading the Rust book.
          Since then I&rsquo;ve built <Link href="/work/becoming">a paid program for a client</Link>,{" "}
          <Link href="/work/shelter-rock">a church&rsquo;s whole website</Link> and{" "}
          <Link href="/work/salvo">a chain with a block every ten milliseconds</Link>. In October
          a skill I wrote for AI agents came{" "}
          <a
            href="https://superteam.fun/earn/listing/build-and-demo-a-mermail-agent-skill"
            target="_blank"
            rel="noopener"
          >
            third out of 243 in Mermail&rsquo;s bounty
          </a>
          . I make the part you touch and everything underneath it.
        </Fill>
        <Link href="/about" className="go">
          How the six months went
        </Link>
      </section>

      <Deck />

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
