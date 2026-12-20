"use client";

import ChatPanel from "@/components/ChatPanel";
import { useContent } from "@/components/admin/ContentContext";
import { Area, RowActions, Section, Text, Toggle, move, uid } from "@/components/admin/fields";
import type { LLMSettings, PageKey, QA } from "@/lib/types";

const PAGES: { key: PageKey; label: string }[] = [
  { key: "work", label: "Work page" },
  { key: "fun", label: "Fun page" },
  { key: "about", label: "About page" },
];

export default function LLMPage() {
  const { content, update, dirty } = useContent();
  if (!content) return null;
  const llm = content.llm;
  const set = <K extends keyof LLMSettings>(k: K, v: LLMSettings[K]) =>
    update((c) => ({ ...c, llm: { ...c.llm, [k]: v } }));
  const setQA = (qa: QA[]) => set("qa", qa);
  const setSuggestions = (page: PageKey, list: string[]) => set("suggestions", { ...llm.suggestions, [page]: list });

  return (
    <div className="llm-admin">
      <div className="llm-admin-form">
        <h1 className="page-title">{llm.name}</h1>
        <p className="muted lead">
          Everything {llm.name} knows comes from this page plus your Profile, About and <b>published</b> projects.
          It never sees drafts.
        </p>

        <Section title="Status">
          <Toggle label={llm.enabled ? "On — visible on your site" : "Off — hidden from your site"} checked={llm.enabled} onChange={(v) => set("enabled", v)} />
          <div className="grid-2">
            <Text label="Name" value={llm.name} onChange={(v) => set("name", v)} hint="Shown at the top of the panel." />
            <Text label="Greeting" value={llm.greeting} onChange={(v) => set("greeting", v)} />
          </div>
        </Section>

        <Section title="About me" hint="Anything you want it to know that isn't elsewhere on the site.">
          <Area
            label="Background"
            rows={12}
            value={llm.background}
            onChange={(v) => set("background", v)}
            placeholder={"Education, how you got into design, what you care about, your process, strengths, hobbies, the kind of role you're looking for, availability…"}
          />
        </Section>

        <Section title="Voice & rules">
          <Area label="Personality / tone" rows={3} value={llm.tone} onChange={(v) => set("tone", v)} />
          <Area
            label="Rules"
            rows={5}
            value={llm.rules}
            onChange={(v) => set("rules", v)}
            hint="What it may or may not talk about (e.g. don't discuss salary; point people to email for anything personal)."
          />
        </Section>

        <Section
          title="Preferred answers"
          hint="Questions you expect, with the answer you'd like. It rephrases them naturally."
          actions={<button type="button" className="btn" onClick={() => setQA([...llm.qa, { id: uid(), q: "", a: "" }])}>+ Add Q&A</button>}
        >
          {llm.qa.length === 0 && <p className="muted">None yet.</p>}
          <div className="stack">
            {llm.qa.map((x, i) => (
              <div key={x.id} className="qa-row">
                <div className="stack grow">
                  <input className="input" placeholder="Question" value={x.q} onChange={(e) => setQA(llm.qa.map((y) => (y.id === x.id ? { ...y, q: e.target.value } : y)))} />
                  <textarea className="input" rows={3} placeholder="Your answer" value={x.a} onChange={(e) => setQA(llm.qa.map((y) => (y.id === x.id ? { ...y, a: e.target.value } : y)))} />
                </div>
                <RowActions
                  onUp={i > 0 ? () => setQA(move(llm.qa, i, -1)) : undefined}
                  onDown={i < llm.qa.length - 1 ? () => setQA(move(llm.qa, i, 1)) : undefined}
                  onRemove={() => setQA(llm.qa.filter((y) => y.id !== x.id))}
                />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Suggested questions" hint="Shown under the greeting. Different for each page; three works best.">
          <div className="grid-3">
            {PAGES.map(({ key, label }) => (
              <div key={key} className="stack">
                <strong className="small">{label}</strong>
                {llm.suggestions[key].map((s, i) => (
                  <div key={i} className="row">
                    <input className="input grow" value={s} onChange={(e) => setSuggestions(key, llm.suggestions[key].map((y, j) => (j === i ? e.target.value : y)))} />
                    <RowActions onRemove={() => setSuggestions(key, llm.suggestions[key].filter((_, j) => j !== i))} />
                  </div>
                ))}
                <div>
                  <button type="button" className="btn btn-sm" onClick={() => setSuggestions(key, [...llm.suggestions[key], ""])}>+ Add</button>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <aside className="llm-admin-test">
        <div className="test-head">
          <strong>Test it</strong>
          <span className="muted small">{dirty ? "Save first — the test uses your saved info." : "Uses your saved info."}</span>
        </div>
        <div className="test-chat">
          <ChatPanel
            name={llm.name}
            greeting={llm.greeting}
            suggestions={llm.suggestions.work}
            subject={content.profile.name.split(" ")[0] || "me"}
          />
        </div>
      </aside>
    </div>
  );
}
