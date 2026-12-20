import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetail from "@/components/ProjectDetail";
import { getContent, publishedProjects } from "@/lib/store";

async function find(slug: string) {
  const list = publishedProjects(await getContent(), "fun");
  const i = list.findIndex((p) => p.slug === slug);
  return i === -1 ? null : { project: list[i], next: list[(i + 1) % list.length] };
}

export async function generateMetadata({ params }: PageProps<"/fun/[slug]">): Promise<Metadata> {
  const found = await find((await params).slug);
  return { title: found?.project.title ?? "Not found" };
}

export default async function Page({ params }: PageProps<"/fun/[slug]">) {
  const found = await find((await params).slug);
  if (!found) notFound();
  return <ProjectDetail project={found.project} next={found.next.id === found.project.id ? undefined : found.next} />;
}
