import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HTTP_METHODS } from "@/lib/request-types";
import { isAllowedHttpUrl, isPrivateAddress } from "@/lib/proxy-validation";

const METHODS = new Set<string>(HTTP_METHODS);
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_RESPONSE_BYTES = 1_048_576;

async function validateTarget(rawUrl: unknown): Promise<string> {
  if (typeof rawUrl !== "string") throw new Error("URL must be a string");
  if (!isAllowedHttpUrl(rawUrl)) throw new Error("Only valid HTTP(S) URLs without local hosts or embedded credentials are allowed");
  const target = new URL(rawUrl);
  const hostname = target.hostname.replace(/^\[|\]$/g, "");

  const addresses = isIP(hostname) ? [{ address: hostname }] : await lookup(hostname, { all: true });
  if (addresses.length === 0 || addresses.some(({ address }) => isPrivateAddress(address))) {
    throw new Error("Requests to private or local network addresses are not allowed");
  }
  return target.toString();
}

async function recordHistory(data: {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string | undefined;
  status: number | null;
}) {
  try {
    await prisma.requestHistory.create({ data });
  } catch (error) {
    // History is best effort; database availability must not mask the proxy result.
    console.error("Failed to record request history", error);
  }
}

export async function POST(req: NextRequest) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
  const input = payload as Record<string, unknown>;
  const method = typeof input.method === "string" ? input.method.toUpperCase() : "";
  if (!METHODS.has(method)) {
    return NextResponse.json({ error: "Unsupported HTTP method" }, { status: 400 });
  }
  if (input.headers !== undefined && (!input.headers || typeof input.headers !== "object" || Array.isArray(input.headers) ||
      Object.values(input.headers).some((value) => typeof value !== "string"))) {
    return NextResponse.json({ error: "Headers must be an object with string values" }, { status: 400 });
  }
  if (input.body !== undefined && typeof input.body !== "string") {
    return NextResponse.json({ error: "Body must be a string" }, { status: 400 });
  }

  const headers = (input.headers ?? {}) as Record<string, string>;
  const body = input.body as string | undefined;
  let url: string;
  try {
    url = await validateTarget(input.url);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid target URL" },
      { status: 400 }
    );
  }

  let response: Response;
  let responseBody: string;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: method !== "GET" && method !== "HEAD" ? body : undefined,
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const contentLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_RESPONSE_BYTES) {
      await response.body?.cancel();
      await recordHistory({ method, url, headers, body, status: response.status });
      return NextResponse.json(
        { error: `Response exceeds the ${MAX_RESPONSE_BYTES} byte limit` },
        { status: 502 }
      );
    }

    if (!response.body) {
      responseBody = "";
    } else {
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > MAX_RESPONSE_BYTES) {
          await reader.cancel();
          await recordHistory({ method, url, headers, body, status: response.status });
          return NextResponse.json(
            { error: `Response exceeds the ${MAX_RESPONSE_BYTES} byte limit` },
            { status: 502 }
          );
        }
        chunks.push(value);
      }
      const bytes = new Uint8Array(totalBytes);
      let offset = 0;
      for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
      }
      responseBody = new TextDecoder().decode(bytes);
    }
  } catch (error) {
    await recordHistory({ method, url, headers, body, status: null });
    return NextResponse.json(
      { error: error instanceof Error && error.name === "TimeoutError"
        ? `Request timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds`
        : error instanceof Error ? error.message : "Request failed" },
      { status: 502 }
    );
  }

  await recordHistory({ method, url, headers, body, status: response.status });

  return NextResponse.json({
    status: response.status,
    statusText: response.statusText,
    headers: Object.fromEntries(response.headers.entries()),
    body: responseBody,
  });
}
