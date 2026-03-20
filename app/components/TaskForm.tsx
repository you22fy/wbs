"use client";

import { useState } from "react";
import { createTask } from "@/app/actions/tasks";

export function AddTaskButton({ milestoneId }: { milestoneId: number }) {
  const [showForm, setShowForm] = useState(false);

  if (!showForm) {
    return (
      <div style={{ gridColumn: "1 / -1" }}>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="w-full py-2 text-sm text-base-content/30 hover:text-primary hover:bg-primary/5 border border-dashed border-base-300 hover:border-primary rounded-lg transition-all duration-200"
        >
          + タスクを追加
        </button>
      </div>
    );
  }

  return (
    <div style={{ gridColumn: "1 / -1" }} className="p-3 bg-base-200/50 border border-base-300 rounded-lg m-1">
      <form
        action={async (formData) => {
          await createTask(formData);
          setShowForm(false);
        }}
        className="flex items-center gap-2 flex-wrap"
      >
        <input type="hidden" name="milestoneId" value={milestoneId} />
        <input
          name="name"
          placeholder="タスク名称"
          required
          className="input input-bordered input-sm flex-1 min-w-[140px]"
          autoFocus
        />
        <select name="status" className="select select-bordered select-sm" defaultValue="yet">
          <option value="yet">未着手</option>
          <option value="doing">進行中</option>
          <option value="pending">保留</option>
          <option value="done">完了</option>
          <option value="canceled">中止</option>
        </select>
        <input name="startDate" type="date" className="input input-bordered input-sm" />
        <input name="endDate" type="date" className="input input-bordered input-sm" />
        <button type="submit" className="btn btn-success btn-sm">作成</button>
        <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost btn-sm">
          キャンセル
        </button>
      </form>
    </div>
  );
}
