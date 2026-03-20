"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createMilestone(formData: FormData) {
  const projectId = Number(formData.get("projectId"));
  const name = formData.get("name") as string;
  const dueDate = (formData.get("dueDate") as string) || null;
  if (!projectId || !name?.trim()) return;

  const db = getDb();
  const maxOrder = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) + 1 as next FROM milestones WHERE project_id = ?")
    .get(projectId) as { next: number };

  db.prepare(
    "INSERT INTO milestones (project_id, name, due_date, sort_order) VALUES (?, ?, ?, ?)"
  ).run(projectId, name.trim(), dueDate || null, maxOrder.next);

  revalidatePath("/");
}

export async function updateMilestone(formData: FormData) {
  const id = Number(formData.get("id"));
  const name = formData.get("name") as string;
  const dueDate = (formData.get("dueDate") as string) || null;
  const isCompleted = formData.get("isCompleted") === "on" ? 1 : 0;
  if (!id || !name?.trim()) return;

  const db = getDb();
  db.prepare(
    "UPDATE milestones SET name = ?, due_date = ?, is_completed = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(name.trim(), dueDate || null, isCompleted, id);

  revalidatePath("/");
}

export async function deleteMilestone(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;

  const db = getDb();
  db.prepare("DELETE FROM milestones WHERE id = ?").run(id);

  revalidatePath("/");
}
