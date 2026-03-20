"use client";

import { useState } from "react";
import type { MilestoneWithTasks } from "@/lib/types";
import { isWeekend } from "@/lib/date-utils";
import { GANTT_COL_WIDTH, GANTT_LEFT } from "@/lib/gantt-layout";
import { deleteMilestone } from "@/app/actions/milestones";
import { AddTaskButton } from "./TaskForm";
import TaskRow from "./TaskRow";
import MilestoneEditModal from "./MilestoneEditModal";

export default function MilestoneRow({
  milestone,
  dates,
  minDate,
}: {
  milestone: MilestoneWithTasks;
  dates: Date[];
  minDate: string;
}) {
  const [showEditModal, setShowEditModal] = useState(false);

  const openEdit = () => setShowEditModal(true);

  return (
    <>
      {/* Milestone header - name cell */}
      <div
        className="sticky left-0 z-20 bg-base-200 border-l-4 border-warning border-b border-r border-base-300 px-2 py-1.5 flex items-center gap-1 group"
        style={{ minWidth: GANTT_COL_WIDTH.name }}
      >
        <span
          className="font-bold text-sm flex-1 truncate cursor-pointer hover:text-primary transition-colors"
          onClick={openEdit}
        >
          {milestone.is_completed ? "✓ " : ""}{milestone.name}
        </span>
        <form action={deleteMilestone} className="inline">
          <input type="hidden" name="id" value={milestone.id} />
          <button
            type="submit"
            className="btn btn-ghost btn-xs opacity-0 group-hover:opacity-100 text-error transition-opacity"
            title="削除"
          >
            ✕
          </button>
        </form>
      </div>

      {/* Due date cell */}
      <div
        className="sticky z-20 bg-base-200 border-b border-r border-base-300 px-1 py-1.5 text-center text-xs text-base-content"
        style={{ left: GANTT_LEFT.status, minWidth: GANTT_COL_WIDTH.status }}
      >
        <span
          className="cursor-pointer hover:text-primary transition-colors"
          onClick={openEdit}
        >
          {milestone.due_date ? `期限: ${milestone.due_date.slice(5)}` : "期限なし"}
        </span>
      </div>

      {/* Task count cell */}
      <div
        className="sticky z-20 bg-base-200 border-b border-r border-base-300 px-1 py-1.5 text-center text-xs text-base-content"
        style={{ left: GANTT_LEFT.period, minWidth: GANTT_COL_WIDTH.period }}
      >
        {milestone.tasks.length} タスク
      </div>

      {/* Completion rate cell */}
      <div
        className="sticky z-20 bg-base-200 border-b border-r-2 border-base-300 px-1 py-1.5 text-center text-xs font-bold"
        style={{ left: GANTT_LEFT.completion, minWidth: GANTT_COL_WIDTH.completion }}
      >
        {milestone.completionRate}%
      </div>

      {/* Gantt cells for milestone row */}
      {dates.map((date, i) => (
        <div
          key={`ms-${milestone.id}-${i}`}
          className={`border-b border-r border-base-300 ${
            isWeekend(date) ? "bg-base-300" : "bg-base-200"
          }`}
        />
      ))}

      {/* Task rows */}
      {milestone.tasks.map((task) => (
        <TaskRow key={task.id} task={task} dates={dates} minDate={minDate} />
      ))}

      {/* Add task button at bottom of milestone */}
      <AddTaskButton milestoneId={milestone.id} />

      {showEditModal && (
        <MilestoneEditModal
          milestone={milestone}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
}
