import { getDayLabel, isWeekend } from "@/lib/date-utils";
import { GANTT_COL_WIDTH, GANTT_LEFT } from "@/lib/gantt-layout";

export default function GanttHeader({ dates }: { dates: Date[] }) {
  return (
    <>
      {/* Month row */}
      <div
        className="sticky left-0 z-20 bg-base-200 border-b border-r border-base-300 px-2 py-1 text-xs font-bold text-base-content"
        style={{ gridColumn: "1 / 5" }}
      >
        項目
      </div>
      {dates.map((date, i) => {
        const showMonth = i === 0 || date.getDate() === 1;
        return (
          <div
            key={`mh-${i}`}
            className={`border-b border-r border-base-300 px-0.5 text-center text-[10px] text-base-content/80 ${
              isWeekend(date) ? "bg-sky-100" : "bg-base-200"
            }`}
          >
            {showMonth ? `${date.getMonth() + 1}月` : ""}
          </div>
        );
      })}

      {/* Day-of-week + date row */}
      <div
        className="sticky left-0 z-20 bg-base-200 border-b border-r border-base-300 px-2 py-1 text-xs font-medium text-base-content"
        style={{ minWidth: GANTT_COL_WIDTH.name }}
      >
        名称
      </div>
      <div
        className="sticky z-20 bg-base-200 border-b border-r border-base-300 px-1 py-1 text-xs font-medium text-base-content text-center"
        style={{ left: GANTT_LEFT.status, minWidth: GANTT_COL_WIDTH.status }}
      >
        ステータス
      </div>
      <div
        className="sticky z-20 bg-base-200 border-b border-r border-base-300 px-1 py-1 text-xs font-medium text-base-content text-center"
        style={{ left: GANTT_LEFT.period, minWidth: GANTT_COL_WIDTH.period }}
      >
        期間
      </div>
      <div
        className="sticky z-20 bg-base-200 border-b border-r border-base-300 px-1 py-1 text-xs font-medium text-base-content text-center"
        style={{ left: GANTT_LEFT.completion, minWidth: GANTT_COL_WIDTH.completion }}
      >
        完了率
      </div>
      {dates.map((date, i) => (
        <div
          key={`dh-${i}`}
          className={`border-b border-r border-base-300 text-center text-[10px] leading-tight py-0.5 ${
            isWeekend(date)
              ? "bg-sky-100 text-sky-900"
              : "bg-base-200 text-base-content/80"
          }`}
        >
          <div>{date.getDate()}</div>
          <div>{getDayLabel(date)}</div>
        </div>
      ))}
    </>
  );
}
