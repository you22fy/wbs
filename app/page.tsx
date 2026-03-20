import { getAllProjects } from "@/lib/queries";
import AppBar from "./components/AppBar";
import ProjectSelector from "./components/ProjectSelector";
import WbsView from "./components/WbsView";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const projectIdStr = typeof params.projectId === "string" ? params.projectId : null;
  const projectId = projectIdStr ? Number(projectIdStr) : null;

  const projects = getAllProjects();

  return (
    <>
      <AppBar />
      <ProjectSelector projects={projects} currentProjectId={projectId} />
      {projectId ? (
        <WbsView projectId={projectId} />
      ) : (
        <div className="flex-1 flex items-center justify-center text-base-content/30 text-lg">
          プロジェクトを選択または作成してください
        </div>
      )}
    </>
  );
}
