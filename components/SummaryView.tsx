"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, CalendarDays, StickyNote } from "lucide-react";
import type { SummaryResponse, SummaryRow } from "@/lib/types";

function getValue(row: SummaryRow, keys: string[]): string {
  for (const key of keys) {
    const val = row[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return "0";
}

export default function SummaryView() {
  const [rows, setRows] = useState<SummaryRow[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/summary", { cache: "no-store" });
      const data: SummaryResponse = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Không tải được dữ liệu 3 ngày.");
        return;
      }
      setRows(Array.isArray(data.rows) ? data.rows : []);
      setUpdatedAt(data.updatedAt || "");
    } catch {
      setError("Lỗi kết nối khi tải tổng kết.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Tổng kết 3 ngày</h2>
          <p className="text-xs text-slate-500">
            {updatedAt ? `Cập nhật lúc ${updatedAt}` : "Dữ liệu từ tab \"3 ngày\""}
          </p>
        </div>
        <button
          type="button"
          onClick={fetchSummary}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-sm font-medium text-sky-700 shadow-sm transition hover:bg-sky-50 active:scale-[0.98] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Làm mới
        </button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {loading && rows.length === 0 ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-3xl border border-sky-100 bg-white/80 p-5"
            />
          ))}
        </div>
      ) : null}

      {!loading && !error && rows.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Chưa có dữ liệu trong tab &quot;3 ngày&quot;.
        </div>
      ) : null}

      <div className="space-y-3.5">
        {rows.map((row, idx) => {
          const dayLabel = getValue(row, ["Ngày", "ngay"]);
          const note = String(row["ghi chú"] ?? "").trim();
          const metrics = [
            { label: "Đái", value: `${getValue(row, ["đái"])} lần`, icon: "💧", bg: "bg-sky-50 text-sky-800" },
            { label: "Ỉa", value: `${getValue(row, ["ỉa"])} lần`, icon: "💩", bg: "bg-amber-50 text-amber-900" },
            { label: "Ngủ", value: `${getValue(row, ["ngủ", "ngu"])} giờ`, icon: "😴", bg: "bg-indigo-50 text-indigo-800" },
            { label: "Ăn", value: `${getValue(row, ["ăn"])} ml`, icon: "🍼", bg: "bg-rose-50 text-rose-800" },
            { label: "Ti mẹ", value: `${getValue(row, ["ti"])} phút`, icon: "🤱", bg: "bg-pink-50 text-pink-800" },
            { label: "Bỉm", value: `${getValue(row, ["bỉm"])} cái`, icon: "🧷", bg: "bg-teal-50 text-teal-800" },
            { label: "Hút sữa", value: `${getValue(row, ["hút sữa"])} ml`, icon: "🥛", bg: "bg-emerald-50 text-emerald-800" },
          ];

          return (
            <article
              key={`${dayLabel}-${idx}`}
              className="animate-pop-in rounded-3xl border border-sky-100 bg-white p-4 shadow-card"
            >
              <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <h3 className="text-base font-bold text-slate-800">
                  {dayLabel !== "0" ? dayLabel : `Ngày ${idx + 1}`}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {metrics.map((m) => (
                  <div
                    key={m.label}
                    className={`flex items-center justify-between rounded-2xl px-3 py-2 ${m.bg}`}
                  >
                    <span className="text-xs font-medium opacity-85">
                      {m.icon} {m.label}
                    </span>
                    <span className="text-sm font-bold">{m.value}</span>
                  </div>
                ))}
              </div>

              {note ? (
                <div className="mt-3 flex items-start gap-2 rounded-2xl bg-slate-50 px-3 py-2.5 text-xs text-slate-700">
                  <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <p className="whitespace-pre-line leading-relaxed">{note}</p>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
