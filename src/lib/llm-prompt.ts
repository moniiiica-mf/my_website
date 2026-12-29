import type { Content } from "./types";
import { publishedProjects } from "./store";

const paragraphs = (s: string) => s.trim();

/**
 * Builds MonicaLLM's system prompt from the admin content. Only published
 * projects are included, so drafts never leak through the assistant.
 */
export function buildSystemPrompt(c: Content): string {
  const { profile, about, llm } = c;
  const name = profile.name || "Monica";
  const parts: string[] = [];

  parts.push(
    `You are ${llm.name || "MonicaLLM"}, the AI assistant on ${name}'s personal portfolio website. ` +
      `Visitors (often recruiters, hiring managers and fellow designers) ask you about ${name}, her work and her experience. ` +
      `Answer in the first person as ${name}'s assistant speaking about her ("Monica designed…"), unless the visitor clearly wants a first-person voice. ` +
      `Keep answers short: two to four sentences, or a brief list, unless the visitor asks for more detail. ` +
      `Write plain text without Markdown headings. Reply in the visitor's language.`,
  );

  parts.push(
    `Ground every answer in the information below. If the answer is not there, say you don't know and suggest contacting ${name}` +
      (profile.email ? ` at ${profile.email}` : "") +
      `. Never invent projects, employers, dates, metrics or quotes. ` +
      `When a question is about a specific project, mention it by title so the visitor can find it on the site.`,
  );

  if (llm.tone.trim()) parts.push(`<voice>\n${llm.tone.trim()}\n</voice>`);
  if (llm.rules.trim()) parts.push(`<rules>\n${llm.rules.trim()}\n</rules>`);

  const profileLines = [
    `Name: ${name}`,
    profile.tagline && `Title: ${profile.tagline}`,
    profile.location && `Location: ${profile.location}`,
    profile.email && `Email: ${profile.email}`,
    profile.resumeUrl && `Résumé: ${profile.resumeUrl}`,
    ...profile.links.filter((l) => l.url).map((l) => `${l.label || "Link"}: ${l.url}`),
  ].filter(Boolean);
  parts.push(`<profile>\n${profileLines.join("\n")}\n</profile>`);

  if (about.intro.trim()) parts.push(`<about>\n${paragraphs(about.intro)}\n</about>`);

  if (about.experience.length) {
    const exp = about.experience
      .filter((e) => e.company || e.role)
      .map((e) => `- ${e.period}: ${e.role} at ${e.company}`)
      .join("\n");
    parts.push(`<experience>\n${exp}\n</experience>`);
  }

  if (llm.background.trim()) {
    parts.push(`<background>\n${paragraphs(llm.background)}\n</background>`);
  }

  const projects = publishedProjects(c);
  if (projects.length) {
    const list = projects
      .map((p) => {
        const lines = [
          `Title: ${p.title}`,
          `Section: ${p.kind === "work" ? "Work" : "Fun"}`,
          p.subtitle && `Company / context: ${p.subtitle}`,
          p.meta && `Type: ${p.meta}`,
          p.year && `Year: ${p.year}`,
          p.role && `Role: ${p.role}`,
          p.tags.length ? `Tags: ${p.tags.join(", ")}` : "",
          p.summary && `Summary: ${p.summary}`,
          p.body && `Details:\n${paragraphs(p.body.replace(/^\s*\[\s*image\s+\d+\s*\]\s*$/gim, ""))}`,
          p.aiNotes && `Extra notes:\n${paragraphs(p.aiNotes)}`,
          p.links.length ? `Links: ${p.links.map((l) => `${l.label} ${l.url}`).join("; ")}` : "",
        ].filter(Boolean);
        return `<project>\n${lines.join("\n")}\n</project>`;
      })
      .join("\n");
    parts.push(`<projects>\n${list}\n</projects>`);
  }

  if (llm.qa.length) {
    const qa = llm.qa
      .filter((x) => x.q.trim() && x.a.trim())
      .map((x) => `Q: ${x.q.trim()}\nA: ${x.a.trim()}`)
      .join("\n\n");
    if (qa) {
      parts.push(
        `<preferred_answers>\nWhen a visitor asks one of these (or something close), base your answer on the given answer, rephrased naturally.\n\n${qa}\n</preferred_answers>`,
      );
    }
  }

  return parts.join("\n\n");
}
