import type { TaskStatus } from "@/lib/types";

const STATUS_CONFIG: Record<TaskStatus, { label: string; className: string }> = {
  yet: { label: "未着手", className: "badge-ghost" },
  doing: { label: "進行中", className: "badge-primary" },
  pending: { label: "保留", className: "badge-warning" },
  done: { label: "完了", className: "badge-success" },
  canceled: { label: "中止", className: "badge-ghost opacity-50 line-through" },
};

export default function StatusBadge({ status }: { status: TaskStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={`badge badge-sm ${config.className}`}>
      {config.label}
    </span>
  );
}

export function getStatusLabel(status: TaskStatus): string {
  return STATUS_CONFIG[status].label;
}
