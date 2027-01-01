import type { Content, Project } from "./types";

/** Placeholder content shown until Monica fills in the admin. */
export function defaultContent(): Content {
  const sample = (
    i: number,
    kind: Project["kind"],
    title: string,
    subtitle: string,
    meta: string,
    coverBg: string,
    tags: string[] = [],
  ): Project => ({
    id: `sample-${kind}-${i}`,
    kind,
    slug: `${kind}-sample-${i}`,
    title,
    subtitle,
    meta,
    year: "2026",
    role: "Product Designer",
    tags,
    summary: "A short summary of the project goes here.",
    body: "Replace this with the story of the project: the problem, your process, and the outcome.\n\nAdd as many paragraphs as you like in the admin.",
    cover: "",
    coverBg,
    coverVideo: "",
    images: [],
    links: [],
    aiNotes: "",
    published: true,
    order: i,
  });

  return {
    profile: {
      name: "Monica Fang",
      tagline: "Interaction Designer",
      email: "",
      location: "",
      resumeUrl: "",
      links: [],
      accent: "#2f45ff",
    },
    about: {
      intro:
        "Write a short introduction about yourself here.\n\nA second paragraph about what you care about as a designer.\n\nWhat you're looking for next, and how to reach you.",
      photo: "",
      experience: [
        { id: "exp-1", period: "Soon", company: "Company", role: "Role", highlight: true },
        { id: "exp-2", period: "2025", company: "Company", role: "Role", highlight: false },
      ],
    },
    funCategories: ["Hackathon", "Code", "Design Concept"],
    projects: [
      sample(1, "work", "Project One", "Company", "Concept 2026", "#e9e1d3"),
      sample(2, "work", "Project Two", "Company", "Shipped 2026", "#dfe6e1"),
      sample(3, "work", "Project Three", "Company", "Concept 2025", "#e3e3ea"),
      sample(4, "work", "Project Four", "Company", "Shipped 2025", "#ebe6e6"),
      sample(1, "fun", "Fun Project One", "Hackathon 2025", "", "#e7e3da", ["Hackathon"]),
      sample(2, "fun", "Fun Project Two", "Personal", "", "#dde3e8", ["Code"]),
      sample(3, "fun", "Fun Project Three", "Concept", "", "#e8e0e6", ["Design Concept"]),
      sample(4, "fun", "Fun Project Four", "Hackathon 2024", "", "#e2e6dc", ["Hackathon"]),
    ],
    llm: {
      enabled: true,
      name: "MonicaLLM",
      greeting: "Ask me anything.",
      background: "",
      tone: "Warm, curious and concise. Friendly but professional; a little playful.",
      rules:
        "Only answer questions about Monica, her work and her experience. If something isn't in the information provided, say you don't know and suggest contacting Monica directly. Never make up projects, employers, dates or numbers.",
      qa: [],
      suggestions: {
        work: [
          "What makes your design approach unique?",
          "Tell me about your design process",
          "Which project are you proudest of?",
        ],
        fun: [
          "What do you build for fun?",
          "Tell me about a hackathon project",
          "What tools do you like to experiment with?",
        ],
        about: [
          "Tell me about your studies",
          "What are your interests outside of work?",
          "What are you looking for in opportunities?",
        ],
      },
    },
    updatedAt: new Date(0).toISOString(),
  };
}
