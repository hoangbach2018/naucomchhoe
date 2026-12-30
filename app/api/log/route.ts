import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import type { LogPayload, LogType } from "@/lib/types";

const ALLOWED_TYPES: LogType[] = [
  "dai",
  "ia",
  "an",
  "hut",
  "ti",
  "bim",
  "ngu",
  "day",
  "note",
];

const NUMERIC_TYPES: LogType[] = ["an", "hut", "ti"];

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "unauthorized", message: "Vui lòng nhập mã PIN." },
      { status: 401 }
    );
  }

  let body: Partial<LogPayload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "invalid_json",
        message: "Nội dung gửi lên không hợp lệ.",
      },
      { status: 400 }
    );
  }

  const type = String(body.type ?? "").trim().toLowerCase() as LogType;
  if (!ALLOWED_TYPES.includes(type)) {
    return NextResponse.json(
      {
        ok: false,
        error: "validation_error",
        message: "Loại hoạt động không hợp lệ.",
      },
      { status: 400 }
    );
  }

  let numericValue: number | undefined;
  if (NUMERIC_TYPES.includes(type)) {
    const parsed = Number(String(body.value ?? "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "validation_error",
          message: "Vui lòng nhập số lớn hơn 0.",
        },
        { status: 400 }
      );
    }
    numericValue = parsed;
  }

  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (type === "note" && !note) {
    return NextResponse.json(
      {
        ok: false,
        error: "validation_error",
        message: "Vui lòng nhập nội dung ghi chú.",
      },
      { status: 400 }
    );
  }

  const webhookUrl =
    process.env.N8N_LOG_WEBHOOK_URL?.trim() ||
    "https://n8n.srv2218403.hstgr.cloud/webhook/may-log";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const secret = process.env.N8N_WEBHOOK_SECRET?.trim();
  if (secret) {
    const headerName =
      process.env.N8N_WEBHOOK_HEADER_NAME?.trim() || "x-webhook-secret";
    headers[headerName] = secret;
  }

  const payload = {
    type,
    value: numericValue,
    note,
    date: typeof body.date === "string" ? body.date.trim() : "",
    time: typeof body.time === "string" ? body.time.trim() : "",
    chatId: process.env.ZALO_CHAT_ID?.trim() || "",
  };

  try {
    const n8nRes = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await n8nRes.json().catch(() => null);
    if (!n8nRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: data?.error || "n8n_error",
          message: data?.message || "Không lưu được vào Google Sheets.",
        },
        { status: n8nRes.status }
      );
    }

    return NextResponse.json({
      ok: true,
      type,
      ngay: data?.ngay ?? "",
      reminderScheduled: Boolean(data?.reminderScheduled),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "upstream_error",
        message: "Không kết nối được tới server n8n.",
      },
      { status: 502 }
    );
  }
}
