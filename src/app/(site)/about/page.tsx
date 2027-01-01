import type { Metadata } from "next";
import Paragraphs from "@/components/Paragraphs";
import { getContent } from "@/lib/store";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const { about, profile } = await getContent();
  const links = [
    profile.email && { label: "Email", url: `mailto:${profile.email}` },
    profile.resumeUrl && { label: "Résumé", url: profile.resumeUrl },
    ...profile.links.filter((l) => l.url),
  ].filter(Boolean) as { label: string; url: string }[];

  return (
    <div className={about.photo ? "about has-photo" : "about"}>
      {about.photo && (
        <figure className="about-photo">
          <img src={about.photo} alt={profile.name} />
        </figure>
      )}
      <div className="about-intro">
        <Paragraphs text={about.intro} />
      </div>

      {about.experience.length > 0 && (
        <dl className="timeline">
          {about.experience.map((e) => (
            <div key={e.id} style={{ display: "contents" }}>
              <dt className={e.highlight ? "is-highlight" : undefined}>{e.period}</dt>
              <dd>
                {e.company}
                <span className="role">{e.role}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}

      {links.length > 0 && (
        <div className="about-links">
          {links.map((l) => (
            <a key={l.label + l.url} href={l.url} target={l.url.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
              {l.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
