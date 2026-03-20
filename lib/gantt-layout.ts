/** ガント左側固定カラムの幅（px） */
export const GANTT_COL_WIDTH = {
  /** 名称（タスク名・マイルストーン名）— 従来の約2倍 */
  name: 400,
  status: 90,
  /** 期間 — 従来200pxの0.75倍 */
  period: 150,
  completion: 80,
} as const;

export const GANTT_LEFT = {
  name: 0,
  status: GANTT_COL_WIDTH.name,
  period: GANTT_COL_WIDTH.name + GANTT_COL_WIDTH.status,
  completion:
    GANTT_COL_WIDTH.name + GANTT_COL_WIDTH.status + GANTT_COL_WIDTH.period,
} as const;

export const GANTT_FIXED_LEFT_TOTAL =
  GANTT_COL_WIDTH.name +
  GANTT_COL_WIDTH.status +
  GANTT_COL_WIDTH.period +
  GANTT_COL_WIDTH.completion;
