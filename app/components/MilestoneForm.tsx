"use client";

import { useState } from "react";
import { createMilestone } from "@/app/actions/milestones";

export default function MilestoneForm({ projectId }: { projectId: number }) {
  const [showForm, setShowForm] = useState(false);

  if (!showForm) {
    return (
      <div className="p-3">
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="w-full py-2 text-sm text-base-content/30 hover:text-primary hover:bg-primary/5 border border-dashed border-base-300 hover:border-primary rounded-lg transition-all duration-200"
        >
          + マイルストーン追加
        </button>
      </div>
    );
  }

  return (
    <form
      action={async (formData) => {
        await createMilestone(formData);
        setShowForm(false);
      }}
      className="p-3 flex items-center gap-2 flex-wrap"
    >
      <input type="hidden" name="projectId" value={projectId} />
      <input
        name="name"
        placeholder="マイルストーン名称"
        required
        className="input input-bordered input-sm flex-1 min-w-[160px]"
        autoFocus
      />
      <input name="dueDate" type="date" className="input input-bordered input-sm" />
      <button type="submit" className="btn btn-success btn-sm">作成</button>
      <button
        type="button"
        onClick={() => setShowForm(false)}
        className="btn btn-ghost btn-sm"
      >
        キャンセル
      </button>
    </form>
  );
}
