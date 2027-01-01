export type LogType =
  | "dai"
  | "ia"
  | "an"
  | "hut"
  | "ti"
  | "bim"
  | "ngu"
  | "day"
  | "note";

export interface LogPayload {
  type: LogType;
  value?: number;
  note?: string;
  date?: string; // YYYY-MM-DD
  time?: string; // HH:mm
}

export interface LogResponse {
  ok: boolean;
  type: LogType;
  ngay: string;
  reminderScheduled?: boolean;
  error?: string;
  message?: string;
}

export interface SummaryRow {
  [key: string]: string | number | null | undefined;
}

export interface SummaryResponse {
  ok: boolean;
  updatedAt?: string;
  rows: SummaryRow[];
  error?: string;
  message?: string;
}

export interface RecentLogEntry {
  id: string;
  type: LogType;
  label: string;
  detail: string;
  timeText: string;
  reminderScheduled?: boolean;
}

export interface SheetRow {
  rowNumber: number;
  ngay: string;
  dai: string;
  ia: string;
  an: string;
  ngu: string;
  day: string;
  ti: string;
  bim: string;
  hut: string;
  ghichu: string;
}

export interface RecentResponse {
  ok: boolean;
  updatedAt?: string;
  rows: SheetRow[];
  error?: string;
  message?: string;
}

export const ACTIVITY_META: Record<
  LogType,
  {
    label: string;
    shortLabel: string;
    unit?: string;
    color: string;
    bg: string;
    border: string;
    icon: string;
  }
> = {
  dai: {
    label: "Đái",
    shortLabel: "Đái",
    color: "text-sky-700",
    bg: "bg-sky-50 hover:bg-sky-100/80",
    border: "border-sky-200/80",
    icon: "💧",
  },
  ia: {
    label: "Ỉa",
    shortLabel: "Ỉa",
    color: "text-amber-800",
    bg: "bg-amber-50 hover:bg-amber-100/80",
    border: "border-amber-200/80",
    icon: "💩",
  },
  bim: {
    label: "Thay bỉm",
    shortLabel: "Bỉm",
    color: "text-teal-700",
    bg: "bg-teal-50 hover:bg-teal-100/80",
    border: "border-teal-200/80",
    icon: "🧷",
  },
  ngu: {
    label: "Ngủ",
    shortLabel: "Ngủ",
    color: "text-indigo-700",
    bg: "bg-indigo-50 hover:bg-indigo-100/80",
    border: "border-indigo-200/80",
    icon: "😴",
  },
  day: {
    label: "Dậy",
    shortLabel: "Dậy",
    color: "text-orange-700",
    bg: "bg-orange-50 hover:bg-orange-100/80",
    border: "border-orange-200/80",
    icon: "☀️",
  },
  an: {
    label: "Ăn",
    shortLabel: "Ăn",
    unit: "ml",
    color: "text-rose-700",
    bg: "bg-rose-50 hover:bg-rose-100/80",
    border: "border-rose-200/80",
    icon: "🍼",
  },
  ti: {
    label: "Ti mẹ",
    shortLabel: "Ti",
    unit: "phút",
    color: "text-pink-700",
    bg: "bg-pink-50 hover:bg-pink-100/80",
    border: "border-pink-200/80",
    icon: "🤱",
  },
  hut: {
    label: "Hút sữa",
    shortLabel: "Hút sữa",
    unit: "ml",
    color: "text-emerald-700",
    bg: "bg-emerald-50 hover:bg-emerald-100/80",
    border: "border-emerald-200/80",
    icon: "🥛",
  },
  note: {
    label: "Ghi chú",
    shortLabel: "Ghi chú",
    color: "text-slate-700",
    bg: "bg-slate-50 hover:bg-slate-100/80",
    border: "border-slate-200",
    icon: "📝",
  },
};
