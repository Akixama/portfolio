"use client";

import { useState } from "react";

const projects = [
  {
    name: "Backd",
    line: "A weighted acquisition protocol on Solana.",
    detail:
      "SOL backed positions become onchain assets with weighted acquisition mechanics and verifiable settlement flows.",
    status: "Devnet",
    tags: ["Rust", "Anchor", "Next.js"],
    href: "https://github.com/Akixama/backd",
    art: "backd",
  },
  {
    name: "TipOnSol",
    line: "Simple creator tipping built on Solana.",
    detail:
      "Create a shareable tip jar, receive SOL and withdraw through one focused wallet experience.",
    status: "Live",
    tags: ["Solana", "Anchor", "JavaScript"],
    href: "https://tiponsol.com",
    art: "tip",
  },
  {
    name: "Sift",
    line: "Token intelligence without the noise.",
    detail:
      "Turns holder concentration, deployer history and suspicious activity into a fast readable verdict.",
    status: "Live",
    tags: ["React", "APIs", "Data UX"],
    href: "https://sifteth.netlify.app/",
    art: "sift",
  },
  {
    name: "Tether",
    line: "A conversational layer for DataHub.",
    detail:
      "Connects AI workflows to complex metadata through MCP so teams can ask questions and get useful answers.",
    status: "Prototype",
    tags: ["TypeScript", "MCP", "DataHub"],
    href: "https://tether-local.allianjola.chatgpt.site",
    art: "tether",
  },
];

const tools = [
  ["TS", "TypeScript", "Typed product logic"],
  ["RE", "React", "Interactive interfaces"],
  ["NX", "Next.js", "Full stack web apps"],
  ["NO", "Node.js", "APIs and services"],
  ["RS", "Rust", "Reliable systems"],
  ["AN", "Anchor", "Solana programs"],
  ["SO", "Solana", "Onchain products"],
  ["MO", "MongoDB", "Application data"],
  ["TW", "Tailwind", "Fast interface styling"],
  ["FG", "Figma", "Product design"],
];

function ExternalArrow() {
  return <span aria-hidden="true">↗</span>;
}

export default function Home() {
  const [activeTool, setActiveTool] = useState("Click a tool to see where it fits");

  return (
    <main className="site" id="top">
      <div className="noise" aria-hidden="true" />

      <nav className="topbar" aria-label="Main navigation">
        <a className="brand" href="#top">aki</a>
        <div className="navGroup">
          <a href="#about">About</a>
          <a href="#projects">Projects</a>
          <a href="#stack">Stack</a>
        </div>
        <a className="navContact" href="/contact">
          Let&apos;s talk <span>↗</span>
        </a>
      </nav>

      <div className="page">
        <header className="profile">
          <div className="avatarWrap">
            <div className="avatarGlow" />
            <img
              className="avatar"
              src="https://github.com/Akixama.png?size=240"
              alt="Aki profile"
            />
            <span className="onlineDot" title="Available to build" />
          </div>
          <p className="hello">Hello, I&apos;m</p>
          <h1>Alli Anjolaoluwa</h1>
          <p className="role">S O F T W A R E&nbsp;&nbsp; E N G I N E E R .</p>
          <div className="locationRow">
            <span>Nigeria</span>
            <i />
            <span>Building across web, Solana and AI</span>
          </div>
          <div className="profileActions">
            <a href="/contact" className="primaryButton">Contact me <ExternalArrow /></a>
            <a href="https://github.com/Akixama" target="_blank" rel="noreferrer" className="iconButton" aria-label="GitHub">GH</a>
            <a href="https://x.com/Anjolaoluw_a" target="_blank" rel="noreferrer" className="iconButton" aria-label="X profile">X</a>
          </div>
        </header>

        <section className="section" id="about">
          <div className="sectionTitle">
            <span>01</span>
            <h2>About</h2>
          </div>
          <div className="aboutCard">
            <p><i />I build complete products, from the first interface to the backend and onchain logic behind it.</p>
            <p><i />My strongest work lives where clear product design meets ambitious engineering.</p>
            <p><i />I study Computer Science at Bowen University and learn fastest by shipping real projects.</p>
            <p><i />Right now I am focused on Solana programs, useful AI products and sharper product experiences.</p>
          </div>
        </section>

        <section className="section" id="projects">
          <div className="sectionTitle titleWithLink">
            <div><span>02</span><h2>Projects</h2></div>
            <a href="https://github.com/Akixama" target="_blank" rel="noreferrer">View GitHub <ExternalArrow /></a>
          </div>
          <div className="projectList">
            {projects.map((project) => (
              <a className="projectCard" href={project.href} target="_blank" rel="noreferrer" key={project.name}>
                <div className={`projectArt ${project.art}`}>
                  <span className="projectStatus"><i />{project.status}</span>
                  {project.art === "backd" && <div className="backdArt"><span /><b>BACKD</b><small>WEIGHTED ACQUISITION</small></div>}
                  {project.art === "tip" && <div className="tipArt"><span>◎</span><b>+0.05 SOL</b><small>Tip received</small></div>}
                  {project.art === "sift" && <div className="siftArt"><small>CONTRACT SCORE</small><b>82</b><span>LOW RISK</span></div>}
                  {project.art === "tether" && <div className="tetherArt"><span /><span /><span /><b>TETHER</b></div>}
                </div>
                <div className="projectBody">
                  <div className="projectHead">
                    <div><h3>{project.name}</h3><p>{project.line}</p></div>
                    <span className="openIcon"><ExternalArrow /></span>
                  </div>
                  <p className="projectDetail">{project.detail}</p>
                  <div className="tagRow">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="section" id="stack">
          <div className="sectionTitle titleWithLink">
            <div><span>03</span><h2>Tech Stack</h2></div>
            <p>{activeTool}</p>
          </div>
          <div className="toolGrid">
            {tools.map(([mark, name, detail]) => (
              <button key={name} onClick={() => setActiveTool(detail)} type="button">
                <span>{mark}</span>
                <b>{name}</b>
              </button>
            ))}
          </div>
        </section>

        <section className="section quoteSection">
          <div className="sectionTitle"><span>04</span><h2>Words I Keep Close</h2></div>
          <blockquote className="quoteCard">
            <span className="quoteMark">“</span>
            <p>My peak is when I am dead.</p>
            <footer><i /> A reminder to keep improving</footer>
          </blockquote>
        </section>

        <section className="section buildLog">
          <div className="sectionTitle"><span>05</span><h2>Build Log</h2></div>
          <div className="logGrid">
            <article><span>ONCHAIN</span><h3>Backd on devnet</h3><p>Weighted positions, wallet flows and live pool reads are working against real Solana state.</p></article>
            <article><span>PRODUCT</span><h3>TipOnSol is live</h3><p>A focused tipping experience taken from program logic to a working product people can use.</p></article>
            <article><span>EXPLORING</span><h3>AI with real context</h3><p>Building assistants that connect to useful data instead of producing isolated answers.</p></article>
          </div>
        </section>

        <footer className="footer">
          <div className="footerMark">A</div>
          <p className="footerLabel">Scrolled this far?</p>
          <h2>Let&apos;s build something<br />people remember.</h2>
          <p className="footerText">Have a project, product idea or technical challenge worth solving?</p>
          <a className="footerButton" href="/contact">Send me a message <ExternalArrow /></a>
          <div className="footerBottom">
            <span>Designed and built by Aki</span>
            <div>
              <a href="https://github.com/Akixama" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://x.com/Anjolaoluw_a" target="_blank" rel="noreferrer">X</a>
              <a href="#top">Top ↑</a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
