"use client";

import { useContent } from "@/components/admin/ContentContext";
import { Area, RowActions, Section, UploadButton, move, uid } from "@/components/admin/fields";
import type { Experience } from "@/lib/types";

export default function AboutPage() {
  const { content, update } = useContent();
  if (!content) return null;
  const a = content.about;
  const setExp = (experience: Experience[]) => update((c) => ({ ...c, about: { ...c.about, experience } }));

  return (
    <>
      <h1 className="page-title">About</h1>
      <Section title="Introduction" hint="Leave an empty line between paragraphs.">
        <Area label="Intro" rows={10} value={a.intro} onChange={(v) => update((c) => ({ ...c, about: { ...c.about, intro: v } }))} />
      </Section>
      <Section title="Photo" hint="Optional. A portrait shown next to your introduction. A tall photo (about 4:5) works best.">
        <div className="cover-edit">
          <div className="cover-preview photo-preview">
            {a.photo ? <img src={a.photo} alt="" /> : <span>No photo</span>}
          </div>
          <div className="row">
            <UploadButton label={a.photo ? "Replace photo" : "Upload photo"} onUploaded={([url]) => update((c) => ({ ...c, about: { ...c.about, photo: url } }))} />
            {a.photo && (
              <button type="button" className="btn" onClick={() => update((c) => ({ ...c, about: { ...c.about, photo: "" } }))}>
                Remove
              </button>
            )}
          </div>
        </div>
      </Section>
      <Section
        title="Experience"
        hint="Newest first. Tick “highlight” to colour the year (e.g. an upcoming role)."
        actions={
          <button type="button" className="btn" onClick={() => setExp([{ id: uid(), period: "", company: "", role: "", highlight: false }, ...a.experience])}>
            + Add role
          </button>
        }
      >
        <div className="stack">
          {a.experience.map((e, i) => (
            <div key={e.id} className="row">
              <input className="input w-sm" placeholder="2026 / Soon" value={e.period} onChange={(ev) => setExp(a.experience.map((x) => (x.id === e.id ? { ...x, period: ev.target.value } : x)))} />
              <input className="input grow" placeholder="Company" value={e.company} onChange={(ev) => setExp(a.experience.map((x) => (x.id === e.id ? { ...x, company: ev.target.value } : x)))} />
              <input className="input grow" placeholder="Role" value={e.role} onChange={(ev) => setExp(a.experience.map((x) => (x.id === e.id ? { ...x, role: ev.target.value } : x)))} />
              <label className="check">
                <input type="checkbox" checked={e.highlight} onChange={(ev) => setExp(a.experience.map((x) => (x.id === e.id ? { ...x, highlight: ev.target.checked } : x)))} />
                highlight
              </label>
              <RowActions
                onUp={i > 0 ? () => setExp(move(a.experience, i, -1)) : undefined}
                onDown={i < a.experience.length - 1 ? () => setExp(move(a.experience, i, 1)) : undefined}
                onRemove={() => setExp(a.experience.filter((x) => x.id !== e.id))}
              />
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
