"use client";

import { useEffect, useRef } from "react";
import { updateMilestone } from "@/app/actions/milestones";
import type { MilestoneWithTasks } from "@/lib/types";

export default function MilestoneEditModal({
  milestone,
  onClose,
}: {
  milestone: MilestoneWithTasks;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const handleClose = () => {
    dialogRef.current?.close();
    onClose();
  };

  return (
    <dialog ref={dialogRef} className="modal" onClose={onClose}>
      <div className="modal-box max-w-lg">
        <h3 className="font-bold text-lg">マイルストーンを編集</h3>
        <p className="text-sm text-base-content/60 mb-4">名称・期限・完了をまとめて変更できます。</p>
        <form
          className="flex flex-col gap-4"
          action={async (formData) => {
            await updateMilestone(formData);
            handleClose();
          }}
        >
          <input type="hidden" name="id" value={milestone.id} />
          <div>
            <label className="label py-1">
              <span className="label-text text-xs">名称</span>
            </label>
            <input
              name="name"
              defaultValue={milestone.name}
              className="input input-bordered w-full"
              placeholder="マイルストーン名"
              required
            />
          </div>
          <div>
            <label className="label py-1">
              <span className="label-text text-xs">期限</span>
            </label>
            <input
              name="dueDate"
              type="date"
              defaultValue={milestone.due_date ?? ""}
              className="input input-bordered w-full"
            />
          </div>
          <label className="label cursor-pointer justify-start gap-3 py-0">
            <input
              type="checkbox"
              name="isCompleted"
              defaultChecked={!!milestone.is_completed}
              className="checkbox checkbox-sm checkbox-primary"
            />
            <span className="label-text">完了</span>
          </label>
          <div className="modal-action mt-2">
            <button type="button" className="btn btn-ghost" onClick={handleClose}>
              キャンセル
            </button>
            <button type="submit" className="btn btn-primary">
              保存
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={handleClose}>close</button>
      </form>
    </dialog>
  );
}
