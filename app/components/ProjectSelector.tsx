"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createProject } from "@/app/actions/projects";
import type { Project } from "@/lib/types";

function isActive(p: Project) {
  return (p.status ?? "active") === "active";
}

export default function ProjectSelector({
  projects,
  currentProjectId,
}: {
  projects: Project[];
  currentProjectId: number | null;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);

  const active = projects.filter(isActive);
  const archived = projects.filter((p) => !isActive(p));

  return (
    <div className="flex items-center gap-3 px-6 py-3 bg-base-100 border-b border-base-200 flex-wrap">
      <label htmlFor="project-select" className="text-sm font-medium">
        プロジェクト:
      </label>
      <select
        id="project-select"
        className="select select-bordered select-sm min-w-[220px]"
        value={currentProjectId ?? ""}
        onChange={(e) => {
          const val = e.target.value;
          if (val) router.push(`/?projectId=${val}`);
          else router.push("/");
        }}
      >
        <option value="">プロジェクトを選択</option>
        {active.length > 0 && (
          <optgroup label="進行中">
            {active.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </optgroup>
        )}
        {archived.length > 0 && (
          <optgroup label="アーカイブ（完了）">
            {archived.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}（完了）
              </option>
            ))}
          </optgroup>
        )}
      </select>
      <button
        type="button"
        onClick={() => setShowForm(!showForm)}
        className="btn btn-primary btn-sm"
      >
        新規プロジェクト
      </button>

      {showForm && (
        <form
          action={async (formData) => {
            await createProject(formData);
            setShowForm(false);
          }}
          className="flex items-center gap-2 w-full mt-2 sm:mt-0 sm:w-auto"
        >
          <input
            name="name"
            placeholder="名称"
            required
            className="input input-bordered input-sm"
          />
          <input
            name="goal"
            placeholder="ゴール"
            className="input input-bordered input-sm"
          />
          <button type="submit" className="btn btn-success btn-sm">
            作成
          </button>
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="btn btn-ghost btn-sm"
          >
            キャンセル
          </button>
        </form>
      )}
    </div>
  );
}
