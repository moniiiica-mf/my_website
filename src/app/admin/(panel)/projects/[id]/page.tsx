"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useContent } from "@/components/admin/ContentContext";
import { Area, LinksEditor, RowActions, Section, Text, Toggle, UploadButton, move, slugify, uid } from "@/components/admin/fields";
import { isVideoUrl, type Project } from "@/lib/types";

export default function ProjectEditor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { content, update, dirty } = useContent();
  if (!content) return null;
  const p = content.projects.find((x) => x.id === id);
  if (!p) {
    return (
      <p className="muted">
        Project not found. <Link href="/admin/work">Back to Work</Link>
      </p>
    );
  }

  const set = <K extends keyof Project>(k: K, v: Project[K]) =>
    update((c) => ({ ...c, projects: c.projects.map((x) => (x.id === id ? { ...x, [k]: v } : x)) }));

  const slugTaken = content.projects.some((x) => x.id !== p.id && x.kind === p.kind && x.slug === p.slug);
  const back = p.kind === "work" ? "/admin/work" : "/admin/fun";

  return (
    <>
      <div className="editor-head">
        <Link href={back} className="muted">← {p.kind === "work" ? "Work" : "Fun"}</Link>
        <div className="row">
          <Toggle label={p.published ? "Published" : "Draft"} checked={p.published} onChange={(v) => set("published", v)} />
          {p.published && (
            <a className="btn" href={`/${p.kind}/${p.slug}`} target="_blank" rel="noreferrer" title={dirty ? "Save first to see your latest changes" : undefined}>
              View on site ↗
            </a>
          )}
        </div>
      </div>

      <h1 className="page-title">{p.title || "Untitled project"}</h1>

      <Section title="Basics">
        <div className="grid-2">
          <Text
            label="Title"
            value={p.title}
            onChange={(v) => {
              const autoSlug = !p.slug || p.slug.startsWith("untitled-") || p.slug === slugify(p.title);
              update((c) => ({
                ...c,
                projects: c.projects.map((x) => (x.id === id ? { ...x, title: v, slug: autoSlug ? slugify(v) || x.slug : x.slug } : x)),
              }));
            }}
          />
          <label className="field">
            <span>URL</span>
            <div className="row">
              <span className="muted">/{p.kind}/</span>
              <input className="input grow" value={p.slug} onChange={(e) => set("slug", slugify(e.target.value))} />
            </div>
            {slugTaken && <small className="error">Another project already uses this URL.</small>}
          </label>
          <Text
            label={p.kind === "work" ? "Company / client" : "Context"}
            value={p.subtitle}
            onChange={(v) => set("subtitle", v)}
            placeholder={p.kind === "work" ? "Notion" : "2nd place @ Hack Western"}
            hint={p.kind === "work" ? "Shown under the image: Company / Type" : "Shown under the title in the grid"}
          />
          {p.kind === "work" && (
            <Text label="Type" value={p.meta} onChange={(v) => set("meta", v)} placeholder="Concept 2025 / Shipped 2026" />
          )}
          <Text label="Role" value={p.role} onChange={(v) => set("role", v)} placeholder="Product Designer" />
          <Text label="Year" value={p.year} onChange={(v) => set("year", v)} placeholder="2026" />
        </div>
        {p.kind === "fun" && content.funCategories.length > 0 && (
          <div className="field">
            <span>Categories</span>
            <div className="chips">
              {content.funCategories.map((cat) => {
                const on = p.tags.includes(cat);
                return (
                  <button key={cat} type="button" className={`chip chip-toggle ${on ? "is-on" : ""}`} onClick={() => set("tags", on ? p.tags.filter((t) => t !== cat) : [...p.tags, cat])}>
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </Section>

      <Section title="Cover" hint="The image shown in the grid and at the top of the project page.">
        <div className="cover-edit">
          <div className="cover-preview" style={{ background: p.coverBg }}>
            {p.cover ? <img src={p.cover} alt="" /> : <span>{p.title}</span>}
          </div>
          <div className="stack">
            <div className="row">
              <UploadButton label={p.cover ? "Replace cover" : "Upload cover"} onUploaded={([url]) => set("cover", url)} />
              {p.cover && <button type="button" className="btn" onClick={() => set("cover", "")}>Remove</button>}
            </div>
            <label className="row">
              <input type="color" className="color" value={p.coverBg} onChange={(e) => set("coverBg", e.target.value)} />
              <span className="muted small">Background colour (shown while loading / with no cover)</span>
            </label>
          </div>
        </div>
      </Section>

      <Section
        title={p.kind === "work" ? "Card video" : "Hover video"}
        hint={
          p.kind === "work"
            ? "Optional. A short muted clip (MP4 or WebM, up to 40 MB) that plays on a loop right in the Work card, in place of the cover. The cover is shown until it loads. Keep it short, about 10–25 seconds."
            : "Optional. A short muted clip (MP4 or WebM, up to 40 MB). When someone hovers the card with a mouse, it plays in a small window next to the pointer; the cover stays as it is. Keep it short, about 10–25 seconds."
        }
      >
        <div className="cover-edit">
          <div className="cover-preview" style={{ background: p.coverBg }}>
            {p.coverVideo ? (
              <video src={p.coverVideo} muted loop playsInline autoPlay />
            ) : (
              <span className="muted small">No video</span>
            )}
          </div>
          <div className="stack">
            <div className="row">
              <UploadButton
                label={p.coverVideo ? "Replace video" : "Upload video"}
                accept="video/mp4,video/webm"
                onUploaded={([url]) => set("coverVideo", url)}
              />
              {p.coverVideo && <button type="button" className="btn" onClick={() => set("coverVideo", "")}>Remove</button>}
            </div>
          </div>
        </div>
      </Section>

      <Section title="Story">
        <Area label="One-line summary" rows={2} value={p.summary} onChange={(v) => set("summary", v)} hint="Large intro text on the project page." />
        <Area label="Details" rows={12} value={p.body} onChange={(v) => set("body", v)} hint="Leave an empty line between paragraphs. Start a line with ## for a section heading, or ### for a smaller one. Write [image 1] on its own line to show image 1 there." />
      </Section>

      <Section
        title="Images"
        hint="Images or short MP4/WebM videos (they play muted on a loop). Put one inside the text by writing its tag, like [image 2], in Details. Ones you don't place show at the end, in this order."
        actions={
          <UploadButton
            multiple
            label="+ Add images"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm"
            onUploaded={(urls) => set("images", [...p.images, ...urls.map((url) => ({ id: uid(), url, caption: "" }))])}
          />
        }
      >
        {p.images.length === 0 && <p className="muted">No images yet.</p>}
        <div className="image-list">
          {p.images.map((img, i) => (
            <div key={img.id} className="image-row">
              {isVideoUrl(img.url) ? <video src={img.url} muted loop autoPlay playsInline /> : <img src={img.url} alt="" />}
              <div className="stack grow">
                <div className="row">
                  <code className="image-tag">[image {i + 1}]</code>
                  {p.body.match(new RegExp(`\\[\\s*image\\s+${i + 1}\\s*\\]`, "i")) ? (
                    <small className="muted">In the text</small>
                  ) : (
                    <small className="muted">At the end</small>
                  )}
                </div>
                <input
                  className="input"
                  placeholder="Caption (optional)"
                  value={img.caption}
                  onChange={(e) => set("images", p.images.map((x) => (x.id === img.id ? { ...x, caption: e.target.value } : x)))}
                />
                {!isVideoUrl(img.url) && (
                  <div className="row">
                    <button type="button" className="btn btn-sm" onClick={() => set("cover", img.url)} disabled={p.cover === img.url}>
                      {p.cover === img.url ? "Cover" : "Use as cover"}
                    </button>
                  </div>
                )}
              </div>
              <RowActions
                onUp={i > 0 ? () => set("images", move(p.images, i, -1)) : undefined}
                onDown={i < p.images.length - 1 ? () => set("images", move(p.images, i, 1)) : undefined}
                onRemove={() => set("images", p.images.filter((x) => x.id !== img.id))}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Links" hint="Live site, prototype, video, case study PDF…">
        <LinksEditor links={p.links} onChange={(v) => set("links", v)} />
      </Section>

      <Section title={`Notes for ${content.llm.name}`} hint="Private. Never shown on the site — only the assistant reads this (once the project is published).">
        <Area
          label="Extra context"
          rows={6}
          value={p.aiNotes}
          onChange={(v) => set("aiNotes", v)}
          placeholder="Behind-the-scenes details, decisions you made, what you learned, results…"
        />
      </Section>

      <div className="danger-zone">
        <button
          type="button"
          className="btn danger"
          onClick={() => {
            if (confirm(`Delete “${p.title}”? This can't be undone after you save.`)) {
              update((c) => ({ ...c, projects: c.projects.filter((x) => x.id !== p.id) }));
              router.push(back);
            }
          }}
        >
          Delete project
        </button>
      </div>
    </>
  );
}
