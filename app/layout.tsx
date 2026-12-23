import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { Header, Footer } from "@/components/Chrome";
import { Reveal } from "@/components/Reveal";
import { PageTransition, ScrollRail } from "@/components/Motion";
import { getSnapshot } from "@/lib/github";
import { buildView } from "@/lib/view";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

export const revalidate = 1800;

export const metadata: Metadata = {
  metadataBase: new URL("https://aki-portfolio-kappa.vercel.app"),
  title: {
    default: "Aki, full stack developer",
    template: "%s · Aki",
  },
  description:
    "I am Alli Anjolaoluwa, and everyone calls me Aki. I build products end to end: the part you touch and everything underneath it.",
  openGraph: {
    title: "Aki, full stack developer",
    description:
      "I build products end to end: the part you touch and everything underneath it.",
    type: "website",
  },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const view = buildView(await getSnapshot());

  return (
    // The font variable goes on <html>, because globals.css builds --font from it in :root.
    <html lang="en" className={bricolage.variable} suppressHydrationWarning>
      <head>
        {/* Before the first paint, so a dark visit never flashes light. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`,
          }}
        />
      </head>
      <body>
        <Header />
        <main>
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer asOf={view.snapshot.asOf} live={view.snapshot.live} />
        <ScrollRail />
        <Reveal />
      </body>
    </html>
  );
}
