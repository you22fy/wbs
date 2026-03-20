"use client";

import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { updateTask, updateTaskMemo, deleteTask } from "@/app/actions/tasks";
import type { Task } from "@/lib/types";

export default function TaskDetailModal({
  task,
  onClose,
}: {
  task: Task;
  onClose: () => void;
}) {
  const [memo, setMemo] = useState(task.memo);
  /** 最後に保存した内容（サーバー反映と照合するためローカルで保持） */
  const [savedMemo, setSavedMemo] = useState(task.memo);
  const memoSaved = memo === savedMemo;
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
      <div className="modal-box max-w-3xl max-h-[85vh] flex flex-col">
        {/* Header with task fields */}
        <form
          action={async (formData) => {
            await updateTask(formData);
          }}
          className="flex flex-col gap-4"
        >
          <input type="hidden" name="id" value={task.id} />

          <div className="flex items-start justify-between gap-2">
            <input
              name="name"
              defaultValue={task.name}
              className="input input-bordered input-lg font-bold flex-1 text-lg"
              placeholder="タスク名"
              required
            />
            <button
              type="button"
              onClick={handleClose}
              className="btn btn-ghost btn-sm btn-circle"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label text-xs">ステータス</label>
              <select
                name="status"
                defaultValue={task.status}
                className="select select-bordered select-sm w-full"
              >
                <option value="yet">未着手</option>
                <option value="doing">進行中</option>
                <option value="pending">保留</option>
                <option value="done">完了</option>
                <option value="canceled">中止</option>
              </select>
            </div>
            <div>
              <label className="label text-xs">開始日</label>
              <input
                name="startDate"
                type="date"
                defaultValue={task.start_date ?? ""}
                className="input input-bordered input-sm w-full"
              />
            </div>
            <div>
              <label className="label text-xs">終了日</label>
              <input
                name="endDate"
                type="date"
                defaultValue={task.end_date ?? ""}
                className="input input-bordered input-sm w-full"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-sm self-end">
            フィールド保存
          </button>
        </form>

        <div className="divider my-2" />

        {/* Memo: 編集とプレビューを同一 state で即時反映 */}
        <div className="flex-1 flex flex-col min-h-0 gap-2">
          <div className="flex items-center justify-between shrink-0">
            <span className="text-sm font-medium text-base-content/80">メモ（Markdown）</span>
            {!memoSaved && (
              <form
                action={async (formData) => {
                  await updateTaskMemo(formData);
                  setSavedMemo((formData.get("memo") as string) ?? "");
                }}
              >
                <input type="hidden" name="id" value={task.id} />
                <input type="hidden" name="memo" value={memo} />
                <button type="submit" className="btn btn-success btn-sm">
                  メモ保存
                </button>
              </form>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-3 flex-1 min-h-0">
            <textarea
              className="textarea textarea-bordered min-h-[180px] md:min-h-[220px] font-mono text-sm leading-relaxed"
              placeholder="メモを入力（Markdown）…"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />
            <div className="overflow-auto rounded-lg border border-base-300 bg-base-200 p-3 min-h-[180px] md:min-h-[220px] text-sm prose prose-sm max-w-none [&_pre]:bg-base-300 [&_code]:text-sm">
              {memo ? (
                <Markdown remarkPlugins={[remarkGfm]}>{memo}</Markdown>
              ) : (
                <p className="text-base-content/40 m-0">プレビュー（入力がここに表示されます）</p>
              )}
            </div>
          </div>
        </div>

        <div className="divider my-2" />

        {/* Footer */}
        <div className="flex items-center justify-between">
          <form action={async (formData) => { await deleteTask(formData); handleClose(); }}>
            <input type="hidden" name="id" value={task.id} />
            <button type="submit" className="btn btn-error btn-outline btn-sm">
              タスク削除
            </button>
          </form>
          <div className="text-xs text-base-content/40">
            作成: {task.created_at} / 更新: {task.updated_at}
          </div>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={handleClose}>close</button>
      </form>
    </dialog>
  );
}
