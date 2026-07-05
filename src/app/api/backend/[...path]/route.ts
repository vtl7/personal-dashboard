import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}

async function proxyRequest(req: NextRequest, params: { path: string[] }) {
  const apiUrl = process.env.VITALITYAI_API_URL || "http://127.0.0.1:8100";
  const webhookToken = process.env.VITALITYAI_WEBHOOK_TOKEN || "";

  // The path array contains everything after /api/backend/
  const backendPath = params.path.join("/");
  
  // Keep query parameters
  const url = new URL(req.url);
  const searchParams = url.search;
  
  const targetUrl = `${apiUrl}/${backendPath}${searchParams}`;

  const headers = new Headers(req.headers);
  headers.set("X-Webhook-Token", webhookToken);
  // Ensure host is not passed along (prevents SNI/Host issues with backend)
  headers.delete("host");

  try {
    const body = req.method !== "GET" && req.method !== "HEAD" ? await req.text() : undefined;
    
    const res = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
      body: body,
      cache: "no-store",
    });

    const responseHeaders = new Headers(res.headers);
    responseHeaders.delete("content-encoding"); // Let Next.js handle compression

    return new NextResponse(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Proxy error to", targetUrl, error);
    return NextResponse.json({ error: "Internal Proxy Error" }, { status: 502 });
  }
}
