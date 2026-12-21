"use client";

import { useState } from "react";
import { HTTP_METHODS } from "@/lib/request-types";
import type { HttpMethod, ProxyRequestInput, ProxyResponse, SaveRequestInput, SavedRequest } from "@/lib/request-types";

type HeaderRow = {
  key: string;
  value: string;
};

type RequestBuilderProps = {
  onSaved: () => void;
  onSent: () => void;
  onNewRequest: () => void;
  loadedRequest: SavedRequest | null;
};

export default function RequestBuilder({ onSaved, onSent, onNewRequest, loadedRequest }: RequestBuilderProps) {
  const [name, setName] = useState(loadedRequest?.name ?? "");
  const [method, setMethod] = useState<HttpMethod>(loadedRequest?.method ?? "GET");
  const [url, setUrl] = useState(loadedRequest?.url ?? "");
  const [headerRows, setHeaderRows] = useState<HeaderRow[]>(() => {
    const rows = Object.entries(loadedRequest?.headers ?? {}).map(([key, value]) => ({ key, value }));
    return rows.length > 0 ? rows : [{ key: "", value: "" }];
  });
  const [body, setBody] = useState(loadedRequest?.body ?? "");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [response, setResponse] = useState<ProxyResponse | null>(null);
  const [showRawResponse, setShowRawResponse] = useState(false);
  const [copiedResponse, setCopiedResponse] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const showBodyField = method === "POST" || method === "PUT" || method === "PATCH";

  const updateHeaderRow = (index: number, field: "key" | "value", newValue: string) => {
    setHeaderRows((rows) =>
      rows.map((row, i) => (i === index ? { ...row, [field]: newValue } : row))
    );
  };

  const addHeaderRow = () => {
    setHeaderRows((rows) => [...rows, { key: "", value: "" }]);
  };

  const removeHeaderRow = (index: number) => {
    setHeaderRows((rows) => rows.filter((_, i) => i !== index));
  };

  const buildHeaders = () =>
    Object.fromEntries(
      headerRows.filter((row) => row.key.trim() !== "").map((row) => [row.key, row.value])
    );

  const copyResponseBody = async () => {
    if (!response) return;
    try {
      await navigator.clipboard.writeText(response.body);
      setCopiedResponse(true);
      window.setTimeout(() => setCopiedResponse(false), 1600);
    } catch {
      setError("Could not copy response body to clipboard");
    }
  };

  const handleSend = async () => {
    setIsLoading(true);
    setResponse(null);
    setError(null);
    setShowRawResponse(false);
    setCopiedResponse(false);

    try {
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          url,
          headers: buildHeaders(),
          body: showBodyField ? body : undefined,
        } satisfies ProxyRequestInput),
      });
      onSent();

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
      } else {
        setResponse(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);

    try {
      const isEditingSavedRequest = loadedRequest !== null && loadedRequest.id > 0;
      const res = await fetch(isEditingSavedRequest ? `/api/requests/${loadedRequest.id}` : "/api/requests", {
        method: isEditingSavedRequest ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || "Untitled request",
          method,
          url,
          headers: buildHeaders(),
          body: showBodyField ? body : undefined,
        } satisfies SaveRequestInput),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save request");
      onSaved();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save request");
    } finally {
      setIsSaving(false);
    }
  };

  let responseBody = response?.body ?? "";
  let responseIsJson = false;
  if (response) {
    try {
      responseBody = JSON.stringify(JSON.parse(response.body), null, 2);
      responseIsJson = true;
    } catch {
      // Keep non-JSON bodies as returned by the server.
    }
  }

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/90 shadow-[0_18px_60px_-36px_rgba(24,24,27,0.28)] dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="border-b border-zinc-100 px-6 py-5 dark:border-zinc-800 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Compose request</h2>
              <p className="mt-1 text-xs text-zinc-500">Add a name, choose a method, and enter an endpoint.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden rounded-full border border-zinc-200 px-2.5 py-1 font-mono text-[10px] text-zinc-400 dark:border-zinc-700 sm:inline-flex">HTTP</span>
              <button
                type="button"
                onClick={onNewRequest}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                Clear form
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6 px-6 py-6 sm:px-8">
          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">Request name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Get account details"
              className="field-control w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </label>

          <div>
            <label className="mb-2 block text-xs font-semibold text-zinc-600 dark:text-zinc-400" htmlFor="request-url">Endpoint</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                aria-label="HTTP method"
                value={method}
                onChange={(e) => setMethod(e.target.value as HttpMethod)}
                className="field-control rounded-xl px-3.5 py-2.5 font-mono text-sm font-semibold sm:w-28"
              >
                {HTTP_METHODS.filter((m) => m !== "HEAD").map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input
                id="request-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://api.example.com/endpoint"
                className="field-control min-w-0 flex-1 rounded-xl px-3.5 py-2.5 font-mono text-sm"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !url}
                className="send-button rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isLoading ? "Sending…" : "Send request ↗"}
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving || !url}
                className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {isSaving ? "Saving…" : loadedRequest && loadedRequest.id > 0 ? "Update" : "Save"}
              </button>
            </div>
          </div>

          <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Headers</h3>
                <p className="mt-1 text-[11px] text-zinc-400">Optional key and value pairs</p>
              </div>
              <button
                onClick={addHeaderRow}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-violet-950/50"
              >
                + Add header
              </button>
            </div>
            <div className="flex flex-col gap-2">
          {headerRows.map((row, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={row.key}
                onChange={(e) => updateHeaderRow(index, "key", e.target.value)}
                placeholder="Header name"
                aria-label={`Header ${index + 1} name`}
                className="field-control min-w-0 flex-1 rounded-xl px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={row.value}
                onChange={(e) => updateHeaderRow(index, "value", e.target.value)}
                placeholder="Value"
                aria-label={`Header ${index + 1} value`}
                className="field-control min-w-0 flex-1 rounded-xl px-3 py-2 text-xs"
              />
              <button
                onClick={() => removeHeaderRow(index)}
                aria-label={`Remove header ${index + 1}`}
                className="rounded-lg px-2 text-sm text-zinc-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/50"
              >
                ×
              </button>
            </div>
          ))}
            </div>
          </div>

          {showBodyField && (
            <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800">
              <div className="mb-2 flex items-end justify-between gap-3">
                <div>
                  <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Request body</h3>
                  <p className="mt-1 text-[11px] text-zinc-400">Raw text · set Content-Type for JSON or other formats</p>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">{body.length} chars</span>
              </div>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder='{"key": "value"}'
                rows={7}
                className="field-control w-full resize-y rounded-xl px-3.5 py-3 font-mono text-xs leading-relaxed"
              />
            </div>
          )}

          {(error || saveError) && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              {error || saveError}
            </div>
          )}
        </div>
      </section>

      {response && (
        <section className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/90 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-6 py-4 dark:border-zinc-800 sm:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">Response</p>
              <h2 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Server reply</h2>
            </div>
            <span className={`rounded-full px-3 py-1.5 font-mono text-xs font-semibold ${response.status < 400 ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"}`}>
              {response.status} {response.statusText}
            </span>
          </div>
          <div className="grid gap-0 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.5fr)]">
            <div className="border-b border-zinc-100 px-6 py-5 dark:border-zinc-800 lg:border-b-0 lg:border-r sm:px-8">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400 [&::-webkit-details-marker]:hidden">
                  <span>Response headers <span className="ml-1 font-mono tracking-normal">({Object.keys(response.headers).length})</span></span>
                  <span aria-hidden="true" className="text-sm transition-transform group-open:rotate-180">⌄</span>
                </summary>
                <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-3 gap-y-2 font-mono text-[11px]">
                  {Object.entries(response.headers).map(([key, value]) => (
                    <div key={key} className="contents">
                      <dt className="text-zinc-500">{key}</dt>
                      <dd className="break-all text-zinc-700 dark:text-zinc-300">{value}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </div>
            <div className="min-w-0 px-6 py-5 sm:px-8">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">Response body</h3>
                <div className="flex items-center gap-1.5">
                  {responseIsJson && (
                    <button
                      onClick={() => setShowRawResponse((raw) => !raw)}
                      className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[10px] font-semibold text-zinc-500 transition hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                      {showRawResponse ? "Pretty JSON" : "Raw"}
                    </button>
                  )}
                  <button
                    onClick={copyResponseBody}
                    className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[10px] font-semibold text-zinc-500 transition hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    {copiedResponse ? "Copied" : "Copy body"}
                  </button>
                </div>
              </div>
              <pre className="max-h-[32rem] overflow-auto rounded-2xl bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">{(showRawResponse ? response.body : responseBody) || "(empty response body)"}</pre>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
