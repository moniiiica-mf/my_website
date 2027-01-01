import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { INTRO_SEEN_KEY, INTRO_SKIP_ATTR } from "@/lib/intro";
import { getContent } from "@/lib/store";
import "./site.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return {
    title: {
      default: `${profile.name} — ${profile.tagline}`,
      template: `%s — ${profile.name}`,
    },
    description: `${profile.name}, ${profile.tagline}. Selected work, side projects and more.`,
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { profile, llm } = await getContent();
  // Runs before the first paint: visitors who already saw the intro this
  // session, or who prefer reduced motion, never see it flash up.
  const skipIntro = `try{if(sessionStorage.getItem("${INTRO_SEEN_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("${INTRO_SKIP_ATTR}","skip")}catch(e){}`;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: skipIntro }} />
      <SiteShell
        name={profile.name}
        tagline={profile.tagline}
        accent={profile.accent}
        llm={{
          // On the live site, hide MonicaLLM until an API key is set, so visitors
          // never meet a chat that can't answer. Local dev always shows it.
          enabled:
            llm.enabled &&
            (process.env.NODE_ENV !== "production" || !!process.env.ANTHROPIC_API_KEY),
          name: llm.name,
          greeting: llm.greeting,
          suggestions: llm.suggestions,
        }}
      >
        {children}
      </SiteShell>
    </>
  );
}
