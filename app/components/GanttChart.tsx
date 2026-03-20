"use client";

import { useCallback, useRef, useState } from "react";
import type { MilestoneWithTasks } from "@/lib/types";
import { generateDateRange } from "@/lib/date-utils";
import { GANTT_COL_WIDTH, GANTT_FIXED_LEFT_TOTAL } from "@/lib/gantt-layout";
import GanttHeader from "./GanttHeader";
import MilestoneRow from "./MilestoneRow";
import MilestoneForm from "./MilestoneForm";

/** 左側固定列の合計幅（px）— タイムラインより左ではドラッグパンしない */
const FIXED_LEFT_PX = GANTT_FIXED_LEFT_TOTAL;

export default function GanttChart({
  milestones,
  projectId,
  minDate,
  maxDate,
}: {
  milestones: MilestoneWithTasks[];
  projectId: number;
  minDate: string;
  maxDate: string;
}) {
  const dates = generateDateRange(minDate, maxDate);
  const totalCols = 4 + dates.length;

  const scrollRef = useRef<HTMLDivElement>(null);
  const panningRef = useRef(false);
  const lastClientXRef = useRef(0);
  const [isPanning, setIsPanning] = useState(false);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = scrollRef.current;
    if (!el) return;

    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, select, textarea, label")) return;
    if (target.closest(".gantt-handle")) return;
    if (target.closest("[data-gantt-bar]")) return;

    const rect = el.getBoundingClientRect();
    const xInViewport = e.clientX - rect.left;
    if (xInViewport < FIXED_LEFT_PX) return;

    e.preventDefault();
    panningRef.current = true;
    lastClientXRef.current = e.clientX;
    setIsPanning(true);
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!panningRef.current) return;
    const el = scrollRef.current;
    if (!el) return;
    const dx = e.clientX - lastClientXRef.current;
    lastClientXRef.current = e.clientX;
    el.scrollLeft -= dx;
  }, []);

  const endPan = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!panningRef.current) return;
    const el = scrollRef.current;
    panningRef.current = false;
    setIsPanning(false);
    if (el) {
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      el.style.cursor = "";
    }
  }, []);

  const updateGrabCursor = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || panningRef.current) return;
    const x = e.clientX - el.getBoundingClientRect().left;
    el.style.cursor = x >= FIXED_LEFT_PX ? "grab" : "";
  }, []);

  const clearGrabCursor = useCallback(() => {
    const el = scrollRef.current;
    if (!el || panningRef.current) return;
    el.style.cursor = "";
  }, []);

  return (
    <div
      ref={scrollRef}
      className={`flex-1 overflow-auto card bg-base-100 shadow-sm m-3 rounded-xl ${
        isPanning ? "select-none" : ""
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPan}
      onPointerCancel={endPan}
      onMouseMove={updateGrabCursor}
      onMouseLeave={clearGrabCursor}
      title="タイムライン上をドラッグで左右にスクロール"
    >
      <div
        className="grid"
        style={{
          gridTemplateColumns: `${GANTT_COL_WIDTH.name}px ${GANTT_COL_WIDTH.status}px ${GANTT_COL_WIDTH.period}px ${GANTT_COL_WIDTH.completion}px repeat(${dates.length}, 32px)`,
          minWidth: `${FIXED_LEFT_PX + dates.length * 32}px`,
        }}
      >
        <GanttHeader dates={dates} />

        {milestones.map((ms) => (
          <MilestoneRow key={ms.id} milestone={ms} dates={dates} minDate={minDate} />
        ))}

        {milestones.length === 0 && (
          <div
            className="text-center text-base-content/40 py-8 text-sm"
            style={{ gridColumn: `1 / ${totalCols + 1}` }}
          >
            マイルストーンを追加してください
          </div>
        )}
      </div>

      <MilestoneForm projectId={projectId} />
    </div>
  );
}
