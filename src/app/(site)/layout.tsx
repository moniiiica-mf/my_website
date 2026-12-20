import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { getContent } from "@/lib/store";
import "./site.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return {
    title: { default: `${profile.name} — ${profile.tagline}`, template: `%s — ${profile.name}` },
    description: `${profile.name}, ${profile.tagline}. Selected work, side projects and more.`,
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { profile, llm } = await getContent();
  return (
    <SiteShell
      name={profile.name}
      tagline={profile.tagline}
      accent={profile.accent}
      llm={{ enabled: llm.enabled, name: llm.name, greeting: llm.greeting, suggestions: llm.suggestions }}
    >
      {children}
    </SiteShell>
  );
}
