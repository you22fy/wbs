"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createTask(formData: FormData) {
  const milestoneId = Number(formData.get("milestoneId"));
  const name = formData.get("name") as string;
  const status = (formData.get("status") as string) || "yet";
  const startDate = (formData.get("startDate") as string) || null;
  const endDate = (formData.get("endDate") as string) || null;
  if (!milestoneId || !name?.trim()) return;

  const db = getDb();
  const maxOrder = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) + 1 as next FROM tasks WHERE milestone_id = ?")
    .get(milestoneId) as { next: number };

  db.prepare(
    "INSERT INTO tasks (milestone_id, name, status, start_date, end_date, sort_order) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(milestoneId, name.trim(), status, startDate || null, endDate || null, maxOrder.next);

  revalidatePath("/");
}

export async function updateTask(formData: FormData) {
  const id = Number(formData.get("id"));
  const name = formData.get("name") as string;
  const status = formData.get("status") as string;
  const startDate = (formData.get("startDate") as string) || null;
  const endDate = (formData.get("endDate") as string) || null;
  if (!id || !name?.trim()) return;

  const db = getDb();
  db.prepare(
    "UPDATE tasks SET name = ?, status = ?, start_date = ?, end_date = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(name.trim(), status, startDate || null, endDate || null, id);

  revalidatePath("/");
}

export async function updateTaskStatus(formData: FormData) {
  const id = Number(formData.get("id"));
  const status = formData.get("status") as string;
  if (!id || !status) return;

  const db = getDb();
  db.prepare(
    "UPDATE tasks SET status = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(status, id);

  revalidatePath("/");
}

export async function updateTaskDates(formData: FormData) {
  const id = Number(formData.get("id"));
  const startDate = (formData.get("startDate") as string) || null;
  const endDate = (formData.get("endDate") as string) || null;
  if (!id) return;

  const db = getDb();
  db.prepare(
    "UPDATE tasks SET start_date = ?, end_date = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(startDate || null, endDate || null, id);

  revalidatePath("/");
}

export async function updateTaskMemo(formData: FormData) {
  const id = Number(formData.get("id"));
  const memo = (formData.get("memo") as string) ?? "";
  if (!id) return;

  const db = getDb();
  db.prepare(
    "UPDATE tasks SET memo = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(memo, id);

  revalidatePath("/");
}

export async function deleteTask(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;

  const db = getDb();
  db.prepare("DELETE FROM tasks WHERE id = ?").run(id);

  revalidatePath("/");
}
