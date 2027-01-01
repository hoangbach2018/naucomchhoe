import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "unauthorized", message: "Vui lòng nhập mã PIN." },
      { status: 401 }
    );
  }

  let body: { rowNumber?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_json", message: "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const rowNumber = Number(body.rowNumber);
  if (!Number.isInteger(rowNumber) || rowNumber < 2) {
    return NextResponse.json(
      {
        ok: false,
        error: "validation_error",
        message: "Số dòng cần xóa không hợp lệ.",
      },
      { status: 400 }
    );
  }

  const webhookUrl =
    process.env.N8N_DELETE_WEBHOOK_URL?.trim() ||
    "https://n8n.srv2218403.hstgr.cloud/webhook/may-delete";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const secret = process.env.N8N_WEBHOOK_SECRET?.trim();
  if (secret) {
    const headerName =
      process.env.N8N_WEBHOOK_HEADER_NAME?.trim() || "x-webhook-secret";
    headers[headerName] = secret;
  }

  try {
    const n8nRes = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ rowNumber }),
      cache: "no-store",
    });

    const data = await n8nRes.json().catch(() => null);
    if (!n8nRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: data?.error || "n8n_error",
          message: data?.message || "Không xóa được dòng trên Google Sheet.",
        },
        { status: n8nRes.status }
      );
    }

    return NextResponse.json({
      ok: true,
      deletedRow: data?.deletedRow ?? rowNumber,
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
