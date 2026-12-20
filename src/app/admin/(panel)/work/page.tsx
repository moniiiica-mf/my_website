"use client";

import ProjectList from "@/components/admin/ProjectList";

export default function WorkAdmin() {
  return (
    <>
      <h1 className="page-title">Work</h1>
      <ProjectList kind="work" />
    </>
  );
}
