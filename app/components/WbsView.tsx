import { getMilestonesWithTasks, getProjectDateRange, getProject } from "@/lib/queries";
import { deleteProject, updateProjectStatus } from "@/app/actions/projects";
import GanttChart from "./GanttChart";

export default function WbsView({ projectId }: { projectId: number }) {
  const project = getProject(projectId);
  if (!project) {
    return <div className="p-4 text-base-content/50">プロジェクトが見つかりません。</div>;
  }

  const milestones = getMilestonesWithTasks(projectId);
  const { minDate, maxDate } = getProjectDateRange(projectId);
  const isArchived = project.status === "completed";

  return (
    <div
      className={`flex flex-col flex-1 min-h-0 ${
        isArchived ? "opacity-[0.97]" : ""
      }`}
    >
      {isArchived && (
        <div className="shrink-0 px-6 py-2 border-b border-base-300 bg-base-300/40 text-sm text-base-content/90 flex items-center gap-2 flex-wrap">
          <span className="badge badge-neutral badge-sm font-normal">アーカイブ済み</span>
          <span>
            このプロジェクトは完了として記録されています。ガントは閲覧・編集できます。進行中に戻すと一覧の「進行中」に再表示されます。
          </span>
        </div>
      )}

      <div
        className={`flex items-center gap-3 px-6 py-3 border-b border-base-200 flex-wrap ${
          isArchived ? "bg-base-300/25" : "bg-base-100"
        }`}
      >
        <h2 className="text-base font-semibold flex items-center gap-2 flex-wrap">
          {project.name}
          {isArchived && (
            <span className="badge badge-ghost badge-sm font-normal text-base-content/70">
              完了
            </span>
          )}
          {!isArchived && (
            <span className="badge badge-success badge-sm font-normal badge-outline">
              進行中
            </span>
          )}
        </h2>
        {project.goal && (
          <span className="text-sm text-base-content/50">— {project.goal}</span>
        )}

        <div className="ml-auto flex items-center gap-2 flex-wrap">
          {isArchived ? (
            <form action={updateProjectStatus}>
              <input type="hidden" name="id" value={project.id} />
              <input type="hidden" name="status" value="active" />
              <button type="submit" className="btn btn-sm btn-outline">
                進行中に戻す
              </button>
            </form>
          ) : (
            <form action={updateProjectStatus}>
              <input type="hidden" name="id" value={project.id} />
              <input type="hidden" name="status" value="completed" />
              <button type="submit" className="btn btn-sm btn-neutral btn-outline">
                完了としてアーカイブ
              </button>
            </form>
          )}
          <form action={deleteProject}>
            <input type="hidden" name="id" value={project.id} />
            <button
              type="submit"
              className="btn btn-ghost btn-xs text-error"
            >
              プロジェクト削除
            </button>
          </form>
        </div>
      </div>

      <div className={isArchived ? "flex-1 min-h-0 bg-base-200/30" : "flex-1 min-h-0"}>
        <GanttChart
          milestones={milestones}
          projectId={projectId}
          minDate={minDate}
          maxDate={maxDate}
        />
      </div>
    </div>
  );
}
