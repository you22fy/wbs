/** 進行中 | 完了（アーカイブ）— 完了でも一覧から開いて閲覧可能 */
export type ProjectStatus = "active" | "completed";

export interface Project {
  id: number;
  name: string;
  goal: string;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export type TaskStatus = "canceled" | "yet" | "doing" | "pending" | "done";

export interface Milestone {
  id: number;
  project_id: number;
  name: string;
  is_completed: number; // 0 or 1
  due_date: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: number;
  milestone_id: number;
  name: string;
  status: TaskStatus;
  start_date: string | null;
  end_date: string | null;
  memo: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MilestoneWithTasks extends Milestone {
  tasks: Task[];
  completionRate: number;
}
