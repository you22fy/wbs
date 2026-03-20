"use server";

import { getDb } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createProject(formData: FormData) {
  const name = formData.get("name") as string;
  const goal = formData.get("goal") as string;
  if (!name?.trim()) return;

  const db = getDb();
  const result = db
    .prepare("INSERT INTO projects (name, goal) VALUES (?, ?)")
    .run(name.trim(), goal?.trim() ?? "");

  revalidatePath("/");
  redirect(`/?projectId=${result.lastInsertRowid}`);
}

export async function updateProject(formData: FormData) {
  const id = Number(formData.get("id"));
  const name = formData.get("name") as string;
  const goal = formData.get("goal") as string;
  if (!id || !name?.trim()) return;

  const db = getDb();
  db.prepare(
    "UPDATE projects SET name = ?, goal = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(name.trim(), goal?.trim() ?? "", id);

  revalidatePath("/");
}

export async function updateProjectStatus(formData: FormData) {
  const id = Number(formData.get("id"));
  const status = formData.get("status") as string;
  if (!id || (status !== "active" && status !== "completed")) return;

  const db = getDb();
  db.prepare(
    "UPDATE projects SET status = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(status, id);

  revalidatePath("/");
}

export async function deleteProject(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;

  const db = getDb();
  db.prepare("DELETE FROM projects WHERE id = ?").run(id);

  revalidatePath("/");
  redirect("/");
}
