import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header, Footer } from "@/components/Chrome";
import { Reveal } from "@/components/Reveal";
import { PageTransition, ScrollRail, ShipToast } from "@/components/Motion";
import { getSnapshot } from "@/lib/github";
import { buildView, WORK_COUNT } from "@/lib/view";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const revalidate = 1800;

export const metadata: Metadata = {
  metadataBase: new URL("https://aki-portfolio-kappa.vercel.app"),
  title: {
    default: "Aki, full stack and onchain",
    template: "%s · Aki",
  },
  description:
    "Alli Anjolaoluwa (Aki) builds products end to end: web apps people pay for, and onchain tools on Solana and Elysium. Nine products, most of them live, all of them open to look at.",
  openGraph: {
    title: "Aki, full stack and onchain",
    description:
      "Web apps people pay for, and onchain tools on Solana and Elysium. Nine products, most of them live.",
    type: "website",
  },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const view = buildView(await getSnapshot());

  return (
    // The font variables go on <html>, because globals.css builds --font and --mono
    // from them in :root, which is the html element.
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <div className="grain" aria-hidden="true" />
        <Header
          workCount={WORK_COUNT}
          shipLabel={view.shipLabel}
          shipMoving={view.shipMoving}
        />
        <main>
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer asOf={view.snapshot.asOf} live={view.snapshot.live} />
        <ScrollRail />
        <Reveal />
        <ShipToast pushes={view.snapshot.pushes.slice(0, 1)} />
      </body>
    </html>
  );
}
