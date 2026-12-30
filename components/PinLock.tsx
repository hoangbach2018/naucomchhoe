"use client";

import { useState } from "react";
import { Cloud, Lock } from "lucide-react";

interface PinLockProps {
  onSuccess: () => void;
}

export default function PinLock({ onSuccess }: PinLockProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pin.trim() || loading) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.message || "Mã PIN không đúng.");
        setPin("");
        return;
      }
      onSuccess();
    } catch {
      setError("Lỗi kết nối, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl bg-white/95 border border-sky-100 p-7 shadow-soft text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
          <Cloud className="h-8 w-8" />
        </div>
        <h1 className="text-xl font-bold text-slate-800">Nhật ký bé Mây</h1>
        <p className="mt-1 text-sm text-slate-500">
          Nhập mã PIN để mở ứng dụng ghi nhanh
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Nhập mã PIN"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-center text-lg tracking-widest text-slate-800 outline-none focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
            />
          </div>

          {error ? (
            <p className="text-sm font-medium text-rose-600">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={loading || !pin.trim()}
            className="w-full rounded-2xl bg-sky-500 py-3 text-base font-semibold text-white transition hover:bg-sky-600 active:scale-[0.99] disabled:opacity-50"
          >
            {loading ? "Đang kiểm tra..." : "Mở khóa"}
          </button>
        </form>
      </div>
    </main>
  );
}
