export type Link = { label: string; url: string };

export type Profile = {
  name: string;
  tagline: string;
  email: string;
  location: string;
  resumeUrl: string;
  links: Link[];
  /** Accent colour used for the cursor, nav marker and highlights. */
  accent: string;
};

export type Experience = {
  id: string;
  /** e.g. "2026" or "Soon" */
  period: string;
  company: string;
  role: string;
  /** Highlight the period in the accent colour (e.g. an upcoming role). */
  highlight: boolean;
};

export type About = {
  /** Paragraphs separated by a blank line. */
  intro: string;
  /** Optional portrait shown on the About page. */
  photo: string;
  experience: Experience[];
};

export type ProjectImage = { id: string; url: string; caption: string };

export type ProjectKind = "work" | "fun";

export type Project = {
  id: string;
  kind: ProjectKind;
  slug: string;
  title: string;
  /** Work: company/client. Fun: context, e.g. "2nd place @ Hack Western". */
  subtitle: string;
  /** e.g. "Concept 2025", "Shipped 2026" */
  meta: string;
  year: string;
  role: string;
  /** Fun-page filter categories, e.g. "Hackathon", "Code". */
  tags: string[];
  summary: string;
  /** Long description; paragraphs separated by a blank line. */
  body: string;
  cover: string;
  /** Background colour shown behind the cover / when there is no cover. */
  coverBg: string;
  /** Optional short muted video that plays over the cover on hover. */
  coverVideo: string;
  images: ProjectImage[];
  links: Link[];
  /** Extra notes only MonicaLLM reads (never shown on the site). */
  aiNotes: string;
  published: boolean;
  order: number;
};

export type QA = { id: string; q: string; a: string };

export type PageKey = "work" | "fun" | "about";

export type LLMSettings = {
  enabled: boolean;
  name: string;
  greeting: string;
  /** Free-form background: who Monica is, what she's looking for, etc. */
  background: string;
  /** Personality / voice. */
  tone: string;
  /** What the assistant may and may not say. */
  rules: string;
  qa: QA[];
  suggestions: Record<PageKey, string[]>;
};

export type Content = {
  profile: Profile;
  about: About;
  funCategories: string[];
  projects: Project[];
  llm: LLMSettings;
  updatedAt: string;
};

/** Project images may also be short videos (mp4/webm), shown muted and looping. */
export const isVideoUrl = (url: string) => /\.(mp4|webm)(\?|$)/i.test(url);
