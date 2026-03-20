import { getDb } from "./db";
import type { Project, ProjectStatus, Milestone, Task, MilestoneWithTasks } from "./types";

type ProjectRow = Omit<Project, "status"> & { status?: string | null };

function normalizeProject(row: ProjectRow): Project {
  const status: ProjectStatus =
    row.status === "completed" ? "completed" : "active";
  return { ...row, status };
}

export function getAllProjects(): Project[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM projects
       ORDER BY CASE WHEN COALESCE(status, 'active') = 'active' THEN 0 ELSE 1 END, updated_at DESC`
    )
    .all() as ProjectRow[];
  return rows.map(normalizeProject);
}

export function getProject(id: number): Project | undefined {
  const db = getDb();
  const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as
    | ProjectRow
    | undefined;
  return row ? normalizeProject(row) : undefined;
}

export function getMilestonesWithTasks(projectId: number): MilestoneWithTasks[] {
  const db = getDb();
  const milestones = db
    .prepare("SELECT * FROM milestones WHERE project_id = ? ORDER BY sort_order, id")
    .all(projectId) as Milestone[];

  return milestones.map((ms) => {
    const tasks = db
      .prepare("SELECT * FROM tasks WHERE milestone_id = ? ORDER BY sort_order, id")
      .all(ms.id) as Task[];

    const activeTasks = tasks.filter((t) => t.status !== "canceled");
    const doneCount = activeTasks.filter((t) => t.status === "done").length;
    const completionRate = activeTasks.length > 0 ? Math.round((doneCount / activeTasks.length) * 100) : 0;

    return { ...ms, tasks, completionRate };
  });
}

export function getProjectDateRange(projectId: number): { minDate: string; maxDate: string } {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT MIN(t.start_date) as min_date, MAX(t.end_date) as max_date
       FROM tasks t
       JOIN milestones m ON t.milestone_id = m.id
       WHERE m.project_id = ? AND t.start_date IS NOT NULL AND t.end_date IS NOT NULL`
    )
    .get(projectId) as { min_date: string | null; max_date: string | null };

  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const future = new Date(today);
  future.setDate(future.getDate() + 30);
  const futureStr = future.toISOString().slice(0, 10);

  const minDate = row?.min_date && row.min_date < todayStr ? row.min_date : todayStr;
  const maxDate = row?.max_date && row.max_date > futureStr ? row.max_date : futureStr;

  return { minDate, maxDate };
}
