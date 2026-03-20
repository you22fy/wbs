"use client";

import { useEffect, useState, useCallback } from "react";
import type { Task } from "@/lib/types";
import { isWeekend, daysBetween, addDays } from "@/lib/date-utils";
import { GANTT_COL_WIDTH, GANTT_LEFT } from "@/lib/gantt-layout";
import { updateTaskStatus, updateTaskDates } from "@/app/actions/tasks";
import StatusBadge from "./StatusBadge";
import TaskDetailModal from "./TaskDetailModal";

const BAR_COLORS: Record<string, string> = {
  yet: "bar-yet",
  doing: "bar-doing",
  pending: "bar-pending",
  done: "bar-done",
  canceled: "bar-canceled",
};

export default function TaskRow({
  task,
  dates,
  minDate,
}: {
  task: Task;
  dates: Date[];
  minDate: string;
}) {
  const [showDetail, setShowDetail] = useState(false);
  const [editingStatus, setEditingStatus] = useState(false);
  const [editingDates, setEditingDates] = useState(false);
  const [dragging, setDragging] = useState<{
    type: "start" | "end" | "move";
    initialX: number;
    offset: number;
  } | null>(null);

  const startIdx = task.start_date ? daysBetween(minDate, task.start_date) : -1;
  const endIdx = task.end_date ? daysBetween(minDate, task.end_date) : -1;
  const hasDates = startIdx >= 0 && endIdx >= 0;

  // Compute visual indices during drag
  let visualStartIdx = startIdx;
  let visualEndIdx = endIdx;
  if (dragging && hasDates) {
    if (dragging.type === "start") {
      visualStartIdx = Math.max(0, Math.min(startIdx + dragging.offset, endIdx));
    } else if (dragging.type === "end") {
      visualEndIdx = Math.max(startIdx, Math.min(endIdx + dragging.offset, dates.length - 1));
    } else {
      const barLen = endIdx - startIdx;
      visualStartIdx = Math.max(0, startIdx + dragging.offset);
      visualEndIdx = Math.min(dates.length - 1, visualStartIdx + barLen);
      visualStartIdx = visualEndIdx - barLen;
    }
  }

  const commitDrag = useCallback(() => {
    if (!dragging || !hasDates) return;

    let newStartIdx = startIdx;
    let newEndIdx = endIdx;

    if (dragging.type === "start") {
      newStartIdx = Math.max(0, Math.min(startIdx + dragging.offset, endIdx));
    } else if (dragging.type === "end") {
      newEndIdx = Math.max(startIdx, Math.min(endIdx + dragging.offset, dates.length - 1));
    } else {
      const barLen = endIdx - startIdx;
      newStartIdx = Math.max(0, startIdx + dragging.offset);
      newEndIdx = Math.min(dates.length - 1, newStartIdx + barLen);
      newStartIdx = newEndIdx - barLen;
    }

    if (newStartIdx !== startIdx || newEndIdx !== endIdx) {
      const fd = new FormData();
      fd.set("id", String(task.id));
      fd.set("startDate", addDays(minDate, newStartIdx));
      fd.set("endDate", addDays(minDate, newEndIdx));
      updateTaskDates(fd);
    }
  }, [dragging, hasDates, startIdx, endIdx, dates.length, minDate, task.id]);

  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragging.initialX;
      const colOffset = Math.round(deltaX / 32);
      setDragging((prev) => (prev ? { ...prev, offset: colOffset } : null));
    };

    const handleMouseUp = () => {
      commitDrag();
      setDragging(null);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging, commitDrag]);

  const handleDragStart = (type: "start" | "end" | "move", e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging({ type, initialX: e.clientX, offset: 0 });
  };

  const dateDisplayText =
    task.start_date && task.end_date
      ? `${task.start_date.slice(5)} 〜 ${task.end_date.slice(5)}`
      : task.start_date
      ? `${task.start_date.slice(5)} 〜`
      : "日付を設定";

  return (
    <>
      {/* Name cell */}
      <div
        className="sticky left-0 z-20 bg-base-100 border-b border-r border-base-300 px-2 py-1 text-sm truncate cursor-pointer hover:bg-base-200 pl-6 transition-colors"
        style={{ minWidth: GANTT_COL_WIDTH.name }}
        onClick={() => setShowDetail(true)}
      >
        {task.name}
      </div>

      {/* Status cell - click-outside overlay pattern */}
      <div
        className="sticky z-20 bg-base-100 border-b border-r border-base-300 px-1 py-1 text-center flex items-center justify-center"
        style={{ left: GANTT_LEFT.status, minWidth: GANTT_COL_WIDTH.status }}
      >
        {editingStatus ? (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setEditingStatus(false)}
            />
            <form
              action={async (formData) => {
                await updateTaskStatus(formData);
                setEditingStatus(false);
              }}
              className="relative z-30"
            >
              <input type="hidden" name="id" value={task.id} />
              <select
                name="status"
                defaultValue={task.status}
                autoFocus
                className="select select-xs w-full"
                onChange={(e) => {
                  const form = e.currentTarget.closest("form");
                  form?.requestSubmit();
                }}
              >
                <option value="yet">未着手</option>
                <option value="doing">進行中</option>
                <option value="pending">保留</option>
                <option value="done">完了</option>
                <option value="canceled">中止</option>
              </select>
            </form>
          </>
        ) : (
          <div
            onClick={() => setEditingStatus(true)}
            className="cursor-pointer"
          >
            <StatusBadge status={task.status} />
          </div>
        )}
      </div>

      {/* Date cell - popover pattern */}
      <div
        className="sticky z-20 bg-base-100 border-b border-r border-base-300 px-1 py-1 text-center text-xs text-base-content flex items-center justify-center relative"
        style={{ left: GANTT_LEFT.period, minWidth: GANTT_COL_WIDTH.period }}
      >
        <div
          onClick={() => setEditingDates(true)}
          className="cursor-pointer hover:text-primary transition-colors"
        >
          {dateDisplayText}
        </div>

        {editingDates && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setEditingDates(false)}
            />
            <form
              action={async (formData) => {
                await updateTaskDates(formData);
                setEditingDates(false);
              }}
              className="absolute top-full left-0 z-30 bg-base-100 shadow-lg rounded-lg border border-base-300 p-3 flex flex-wrap items-center gap-2 max-w-[min(100vw-2rem,380px)]"
            >
              <input type="hidden" name="id" value={task.id} />
              <input
                name="startDate"
                type="date"
                defaultValue={task.start_date ?? ""}
                className="input input-xs input-bordered flex-1"
                autoFocus
              />
              <span className="text-base-content/60">〜</span>
              <input
                name="endDate"
                type="date"
                defaultValue={task.end_date ?? ""}
                className="input input-xs input-bordered flex-1"
              />
              <button type="submit" className="btn btn-xs btn-primary">OK</button>
            </form>
          </>
        )}
      </div>

      {/* Empty completion rate cell for tasks */}
      <div
        className="sticky z-20 bg-base-100 border-b border-r border-base-300 px-1 py-1"
        style={{ left: GANTT_LEFT.completion, minWidth: GANTT_COL_WIDTH.completion }}
      />

      {/* Gantt cells */}
      {dates.map((date, i) => {
        const hasBar =
          i >= visualStartIdx && i <= visualEndIdx && hasDates;
        const isFirst = hasBar && i === visualStartIdx;
        const isLast = hasBar && i === visualEndIdx;

        return (
          <div
            key={`t-${task.id}-${i}`}
            className={`border-b border-r border-base-300/60 relative ${
              isWeekend(date) ? "bg-sky-50" : "bg-base-100"
            }`}
            style={{ userSelect: dragging ? "none" : undefined }}
          >
            {hasBar && (
              <div
                data-gantt-bar
                className={`absolute inset-x-0 top-1 bottom-1 ${BAR_COLORS[task.status]} ${
                  dragging ? "opacity-60" : "opacity-90"
                } cursor-grab active:cursor-grabbing`}
                style={{
                  borderRadius: isFirst && isLast ? "4px" : isFirst ? "4px 0 0 4px" : isLast ? "0 4px 4px 0" : "0",
                }}
                onMouseDown={(e) => handleDragStart("move", e)}
              />
            )}
            {/* Left drag handle */}
            {isFirst && (
              <div
                className="gantt-handle absolute left-0 top-0 bottom-0 w-2 cursor-col-resize z-10 rounded-l"
                onMouseDown={(e) => handleDragStart("start", e)}
              />
            )}
            {/* Right drag handle */}
            {isLast && (
              <div
                className="gantt-handle absolute right-0 top-0 bottom-0 w-2 cursor-col-resize z-10 rounded-r"
                onMouseDown={(e) => handleDragStart("end", e)}
              />
            )}
          </div>
        );
      })}

      {/* Detail modal */}
      {showDetail && (
        <TaskDetailModal task={task} onClose={() => setShowDetail(false)} />
      )}
    </>
  );
}
