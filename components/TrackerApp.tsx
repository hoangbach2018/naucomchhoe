"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Cloud,
  LogOut,
  PlusCircle,
  Send,
  X,
} from "lucide-react";
import PinLock from "./PinLock";
import SummaryView from "./SummaryView";
import {
  ACTIVITY_META,
  type LogResponse,
  type LogType,
  type RecentLogEntry,
} from "@/lib/types";

const RECENT_STORAGE_KEY = "may_tracker_recent_v1";

const QUICK_ONE_TAP: LogType[] = ["dai", "bim", "ngu", "day"];
const DETAIL_CARDS: LogType[] = ["an", "ti", "hut", "ia", "note"];

const PRESETS: Partial<Record<LogType, number[]>> = {
  an: [30, 50, 60, 80, 90, 120],
  ti: [10, 15, 20, 25, 30, 40],
  hut: [40, 60, 80, 100, 120, 150],
};

const NOTE_CHIPS: Partial<Record<LogType, string[]>> = {
  ia: ["ỉa vàng đẹp", "ỉa nát", "ỉa lỏng", "ỉa xanh", "táo bón"],
  ti: ["Ti trái", "Ti phải", "Cả hai bên"],
  note: ["Uống D3", "Xước mặt", "Da khô", "Quấy khóc"],
};

function getVietnamNow() {
  const now = new Date();
  const dateFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  return { date: dateFmt, time: timeFmt };
}

export default function TrackerApp() {
  const [authReady, setAuthReady] = useState(false);
  const [pinRequired, setPinRequired] = useState(false);
  const [authenticated, setAuthenticated] = useState(true);

  const [tab, setTab] = useState<"log" | "summary">("log");
  const [clock, setClock] = useState(() => getVietnamNow());
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [customDate, setCustomDate] = useState(() => getVietnamNow().date);
  const [customTime, setCustomTime] = useState(() => getVietnamNow().time);

  const [submitting, setSubmitting] = useState<LogType | null>(null);
  const [activeSheet, setActiveSheet] = useState<LogType | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [inputNote, setInputNote] = useState("");

  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [recentLogs, setRecentLogs] = useState<RecentLogEntry[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setRecentLogs(parsed);
      }
    } catch {
      // ignore storage errors
    }

    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setPinRequired(Boolean(data.pinRequired));
        setAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => {
        setAuthenticated(true);
      })
      .finally(() => setAuthReady(true));
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setClock(getVietnamNow()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  function pushRecent(entry: RecentLogEntry) {
    setRecentLogs((prev) => {
      const next = [entry, ...prev].slice(0, 12);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  function openSheet(type: LogType) {
    setActiveSheet(type);
    setInputValue(
      type === "an" ? "60" : type === "ti" ? "20" : type === "hut" ? "80" : ""
    );
    setInputNote("");
  }

  async function submitLog(type: LogType, value?: number, note?: string) {
    if (submitting) return;
    setSubmitting(type);

    try {
      const res = await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          value,
          note: note?.trim() || "",
          date: useCustomTime ? customDate : "",
          time: useCustomTime ? customTime : "",
        }),
      });
      const data: LogResponse = await res.json().catch(() => ({
        ok: false,
        type,
        ngay: "",
      }));

      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }

      if (!res.ok || !data.ok) {
        setToast({
          type: "error",
          text: data.message || "Lưu thất bại, vui lòng thử lại.",
        });
        return;
      }

      const meta = ACTIVITY_META[type];
      const detailParts: string[] = [];
      if (value !== undefined && meta.unit) {
        detailParts.push(`${value} ${meta.unit}`);
      }
      if (note?.trim()) {
        detailParts.push(note.trim());
      }
      const detail = detailParts.join(" • ") || "1 lần";

      pushRecent({
        id: `${Date.now()}-${type}`,
        type,
        label: meta.label,
        detail,
        timeText: data.ngay || `${clock.date} ${clock.time}`,
        reminderScheduled: data.reminderScheduled,
      });

      setToast({
        type: "success",
        text: data.reminderScheduled
          ? `Đã lưu ${meta.label} + hẹn nhắc Zalo 1h45p`
          : `Đã lưu ${meta.label}${detailParts.length ? `: ${detail}` : ""}`,
      });
      setActiveSheet(null);
      setInputNote("");
    } catch {
      setToast({
        type: "error",
        text: "Không kết nối được tới server.",
      });
    } finally {
      setSubmitting(null);
    }
  }

  async function handleSheetSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSheet) return;
    const isNumeric = ["an", "ti", "hut"].includes(activeSheet);
    if (isNumeric) {
      const parsed = Number(inputValue.replace(",", "."));
      if (!Number.isFinite(parsed) || parsed <= 0) {
        setToast({ type: "error", text: "Vui lòng nhập số lớn hơn 0." });
        return;
      }
      await submitLog(activeSheet, parsed, inputNote);
      return;
    }
    if (activeSheet === "note" && !inputNote.trim()) {
      setToast({ type: "error", text: "Vui lòng nhập nội dung ghi chú." });
      return;
    }
    await submitLog(activeSheet, undefined, inputNote);
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthenticated(false);
  }

  if (!authReady) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-sky-600">
          <Cloud className="h-9 w-9 animate-pulse" />
          <span className="text-sm font-medium text-slate-500">Đang tải...</span>
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return <PinLock onSuccess={() => setAuthenticated(true)} />;
  }

  const sheetMeta = activeSheet ? ACTIVITY_META[activeSheet] : null;
  const sheetIsNumeric = activeSheet
    ? ["an", "ti", "hut"].includes(activeSheet)
    : false;
  const sheetPresets = activeSheet ? PRESETS[activeSheet] ?? [] : [];
  const sheetChips = activeSheet ? NOTE_CHIPS[activeSheet] ?? [] : [];

  return (
    <div className="mx-auto min-h-screen max-w-xl px-4 pt-5 pb-24">
      {/* Header */}
      <header className="mb-5 flex items-center justify-between rounded-3xl border border-sky-100 bg-white/90 px-4 py-3.5 shadow-card backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-sky-500 text-white shadow-sm">
            <Cloud className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-slate-800">
              Nhật ký bé Mây
            </h1>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3 w-3" />
              Hôm nay • {clock.time} (VN)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const now = getVietnamNow();
              if (!useCustomTime) {
                setCustomDate(now.date);
                setCustomTime(now.time);
              }
              setUseCustomTime((v) => !v);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              useCustomTime
                ? "bg-amber-100 text-amber-800 border border-amber-200"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {useCustomTime ? "Đang ghi bù" : "Ghi bù giờ"}
          </button>
          {pinRequired ? (
            <button
              type="button"
              onClick={handleLogout}
              title="Khóa ứng dụng"
              className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
            >
              <LogOut className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </header>

      {/* Custom Date/Time Picker */}
      {useCustomTime && tab === "log" ? (
        <div className="animate-pop-in mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 px-3.5 py-3">
          <span className="text-xs font-semibold text-amber-900">
            Thời gian ghi bù:
          </span>
          <input
            type="date"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-amber-400"
          />
          <input
            type="time"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-amber-400"
          />
        </div>
      ) : null}

      {tab === "log" ? (
        <main className="space-y-5">
          {/* 1-tap quick actions */}
          <section>
            <h2 className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Bấm 1 chạm để lưu ngay
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {QUICK_ONE_TAP.map((type) => {
                const meta = ACTIVITY_META[type];
                const busy = submitting === type;
                return (
                  <button
                    key={type}
                    type="button"
                    disabled={submitting !== null}
                    onClick={() => submitLog(type)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-3xl border px-4 py-5 shadow-card transition active:scale-[0.97] disabled:opacity-60 ${meta.bg} ${meta.border}`}
                  >
                    <span className="text-3xl leading-none">{meta.icon}</span>
                    <span className={`text-base font-bold ${meta.color}`}>
                      {busy ? "Đang lưu..." : meta.label}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {type === "ngu"
                        ? "Ghi giờ ngủ"
                        : type === "day"
                        ? "Ghi giờ dậy"
                        : "+1 lần"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Actions with input / options */}
          <section>
            <h2 className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Chọn để điền số / ghi chú
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {DETAIL_CARDS.map((type) => {
                const meta = ACTIVITY_META[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => openSheet(type)}
                    className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3.5 text-left shadow-card transition active:scale-[0.98] ${
                      type === "note" ? "col-span-2 sm:col-span-2" : ""
                    } ${meta.bg} ${meta.border}`}
                  >
                    <span className="text-2xl leading-none">{meta.icon}</span>
                    <div className="min-w-0">
                      <p className={`text-sm font-bold ${meta.color}`}>
                        {meta.label}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {meta.unit
                          ? `Nhập ${meta.unit}`
                          : type === "ia"
                          ? "Tình trạng phân"
                          : "Lưu note ngày"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Recent local logs */}
          <section>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Vừa ghi gần đây
              </h2>
              {recentLogs.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setRecentLogs([]);
                    localStorage.removeItem(RECENT_STORAGE_KEY);
                  }}
                  className="text-[11px] font-medium text-slate-400 hover:text-slate-600"
                >
                  Xóa lịch sử máy
                </button>
              ) : null}
            </div>

            {recentLogs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-sky-200 bg-white/70 px-4 py-6 text-center text-xs text-slate-500">
                Chưa có lượt ghi nào từ trình duyệt này. Bấm một nút ở trên để
                ghi thẳng vào Google Sheet <strong>Mây</strong>.
              </div>
            ) : (
              <ul className="space-y-2">
                {recentLogs.map((item) => {
                  const meta = ACTIVITY_META[item.type];
                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl leading-none">{meta.icon}</span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {item.label}{" "}
                            <span className="font-normal text-slate-500">
                              • {item.detail}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {item.timeText}
                            {item.reminderScheduled
                              ? " • Đã hẹn nhắc Zalo 1h45p"
                              : ""}
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>
      ) : (
        <SummaryView />
      )}

      {/* Toast */}
      {toast ? (
        <div className="fixed inset-x-0 top-4 z-50 flex justify-center px-4 pointer-events-none">
          <div
            className={`animate-pop-in rounded-2xl px-4 py-2.5 text-sm font-semibold shadow-lg ${
              toast.type === "success"
                ? "bg-emerald-600 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            {toast.text}
          </div>
        </div>
      ) : null}

      {/* Bottom Sheet Modal */}
      {activeSheet && sheetMeta ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/35 backdrop-blur-[1px] sm:items-center sm:p-4">
          <div
            className="absolute inset-0"
            onClick={() => setActiveSheet(null)}
          />
          <form
            onSubmit={handleSheetSubmit}
            className="animate-pop-in relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{sheetMeta.icon}</span>
                <h3 className="text-lg font-bold text-slate-800">
                  Ghi {sheetMeta.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                className="rounded-xl bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {sheetIsNumeric ? (
              <div className="mb-4 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Số lượng ({sheetMeta.unit})
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="1"
                  required
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={`Nhập số ${sheetMeta.unit}`}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-lg font-bold text-slate-800 outline-none focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
                />
                {sheetPresets.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {sheetPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setInputValue(String(preset))}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          inputValue === String(preset)
                            ? "bg-sky-500 text-white"
                            : "bg-sky-50 text-sky-700 hover:bg-sky-100"
                        }`}
                      >
                        {preset} {sheetMeta.unit}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="mb-5 space-y-2">
              <label className="block text-xs font-semibold text-slate-600">
                {activeSheet === "note"
                  ? "Nội dung ghi chú"
                  : activeSheet === "ia"
                  ? "Tình trạng (tùy chọn)"
                  : "Ghi chú thêm (tùy chọn)"}
              </label>

              {sheetChips.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {sheetChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        setInputNote((prev) =>
                          prev.trim() ? `${prev.trim()}, ${chip}` : chip
                        )
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              ) : null}

              <textarea
                rows={activeSheet === "note" ? 3 : 2}
                value={inputNote}
                onChange={(e) => setInputNote(e.target.value)}
                placeholder={
                  activeSheet === "ia"
                    ? "Ví dụ: ỉa vàng, hơi nát..."
                    : activeSheet === "note"
                    ? "Ví dụ: xước mặt, da tay khô..."
                    : "Ghi chú thêm nếu cần..."
                }
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting !== null}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-sky-600 active:scale-[0.99] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Đang lưu vào Sheet..." : `Lưu ${sheetMeta.label}`}
            </button>
          </form>
        </div>
      ) : null}

      {/* Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-sky-100 bg-white/95 backdrop-blur">
        <div className="mx-auto grid max-w-xl grid-cols-2 gap-1 px-4 py-2">
          <button
            type="button"
            onClick={() => setTab("log")}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-xs font-semibold transition ${
              tab === "log"
                ? "bg-sky-50 text-sky-700"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <PlusCircle className="h-5 w-5" />
            Ghi nhanh
          </button>
          <button
            type="button"
            onClick={() => setTab("summary")}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-xs font-semibold transition ${
              tab === "summary"
                ? "bg-sky-50 text-sky-700"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <BarChart3 className="h-5 w-5" />
            Tổng kết 3 ngày
          </button>
        </div>
      </nav>
    </div>
  );
}
