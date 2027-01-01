"use client";

import { useContent } from "@/components/admin/ContentContext";
import { LinksEditor, Section, Text, UploadButton } from "@/components/admin/fields";
import type { Profile } from "@/lib/types";

export default function ProfilePage() {
  const { content, update } = useContent();
  if (!content) return null;
  const p = content.profile;
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) =>
    update((c) => ({ ...c, profile: { ...c.profile, [k]: v } }));

  return (
    <>
      <h1 className="page-title">Profile</h1>
      <Section title="Basics" hint="Shown in the top-left of every page.">
        <div className="grid-2">
          <Text label="Name" value={p.name} onChange={(v) => set("name", v)} />
          <Text label="Tagline" value={p.tagline} onChange={(v) => set("tagline", v)} placeholder="Interaction Designer" />
          <Text label="Email" type="email" value={p.email} onChange={(v) => set("email", v)} />
          <Text label="Location" value={p.location} onChange={(v) => set("location", v)} placeholder="Los Angeles, CA" />
          <Text label="Résumé link" value={p.resumeUrl} onChange={(v) => set("resumeUrl", v)} placeholder="https://… or upload a PDF" />
          <div className="row">
            <UploadButton label={p.resumeUrl.startsWith("/uploads/") ? "Replace résumé PDF" : "Upload résumé PDF"} accept="application/pdf" onUploaded={([url]) => set("resumeUrl", url)} />
            {p.resumeUrl && (
              <a className="btn" href={p.resumeUrl} target="_blank" rel="noreferrer">
                Open
              </a>
            )}
          </div>
        </div>
      </Section>
      <Section title="Links" hint="LinkedIn, Instagram, GitHub… shown at the bottom of About.">
        <LinksEditor links={p.links} onChange={(v) => set("links", v)} />
      </Section>
      <Section title="Accent colour" hint="Used for the cursor, the active nav dot and highlights.">
        <div className="row">
          <input type="color" value={p.accent} onChange={(e) => set("accent", e.target.value)} className="color" />
          <input className="input" value={p.accent} onChange={(e) => set("accent", e.target.value)} />
          <span className="swatch-row">
            {["#2f45ff", "#5b6b2f", "#8a1c2b", "#e2552d", "#1d1d1b"].map((c) => (
              <button key={c} type="button" className="swatch" style={{ background: c }} onClick={() => set("accent", c)} aria-label={c} />
            ))}
          </span>
        </div>
      </Section>
    </>
  );
}
