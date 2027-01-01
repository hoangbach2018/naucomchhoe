import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json(
      { ok: false, error: "unauthorized", message: "Vui lòng nhập mã PIN." },
      { status: 401 }
    );
  }

  const webhookUrl =
    process.env.N8N_RECENT_WEBHOOK_URL?.trim() ||
    "https://n8n.srv2218403.hstgr.cloud/webhook/may-recent";

  const headers: Record<string, string> = {};
  const secret = process.env.N8N_WEBHOOK_SECRET?.trim();
  if (secret) {
    const headerName =
      process.env.N8N_WEBHOOK_HEADER_NAME?.trim() || "x-webhook-secret";
    headers[headerName] = secret;
  }

  try {
    const n8nRes = await fetch(webhookUrl, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const data = await n8nRes.json().catch(() => null);
    if (!n8nRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: data?.error || "n8n_error",
          message: data?.message || "Không tải được danh sách gần đây.",
          rows: [],
        },
        { status: n8nRes.status }
      );
    }

    return NextResponse.json({
      ok: true,
      updatedAt: data?.updatedAt ?? "",
      rows: Array.isArray(data?.rows) ? data.rows : [],
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "upstream_error",
        message: "Không kết nối được tới server n8n.",
        rows: [],
      },
      { status: 502 }
    );
  }
}
