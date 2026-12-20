import type { Metadata } from "next";
import FunGrid from "@/components/FunGrid";
import { getContent, publishedProjects } from "@/lib/store";

export const metadata: Metadata = { title: "Fun" };

export default async function FunPage() {
  const content = await getContent();
  const projects = publishedProjects(content, "fun");
  const used = new Set(projects.flatMap((p) => p.tags));
  const categories = content.funCategories.filter((c) => used.has(c));
  return <FunGrid projects={projects} categories={categories} />;
}
