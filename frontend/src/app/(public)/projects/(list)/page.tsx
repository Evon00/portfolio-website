import type { Metadata } from "next";
import { getProjects } from "@/shared/_controllers/project/index.server";
import { ProjectList } from "@/features/project/ui/project-list";
import { Container } from "@/shared/components/container";
import { ListHeading, TotalCount } from "@/shared/components/list-heading";
import { pageMetadata } from "@/shared/libs/seo";

export const metadata: Metadata = pageMetadata({ title: "프로젝트", path: "/projects" });

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <Container className="pt-fluid-40-56">
        <ListHeading
          title="프로젝트"
          count={<TotalCount count={projects.length} unit="개의 프로젝트" />}
          character={{ name: "blob-mustard-happy", className: "aspect-[170/101.4] w-fluid-120-170" }}
        />
      </Container>
      <Container className="pt-fluid-40-56 pb-fluid-96-120">
        <ProjectList projects={projects} />
      </Container>
    </>
  );
}
