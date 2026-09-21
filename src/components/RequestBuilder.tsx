"use client";

import { useState, useEffect } from "react";

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
type HttpMethod = (typeof HTTP_METHODS)[number];

type ProxyResponse = {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
};

type HeaderRow = {
  key: string;
  value: string;
};

type LoadedRequest = {
  id: number;
  name: string;
  method: string;
  url: string;
  headers: Record<string, string> | null;
  body: string | null;
};

type RequestBuilderProps = {
  onSaved: () => void;
  loadedRequest: LoadedRequest | null;
};

export default function RequestBuilder({ onSaved, loadedRequest }: RequestBuilderProps) {
  const [name, setName] = useState("");
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [url, setUrl] = useState("");
  const [headerRows, setHeaderRows] = useState<HeaderRow[]>([
    { key: "", value: "" },
  ]);
  const [body, setBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [response, setResponse] = useState<ProxyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const showBodyField = method === "POST" || method === "PUT" || method === "PATCH";

  useEffect(() => {
  if (loadedRequest) {
    setName(loadedRequest.name);
    setMethod(loadedRequest.method as HttpMethod);
    setUrl(loadedRequest.url);
    setBody(loadedRequest.body ?? "");

    const headers = loadedRequest.headers ?? {};
    const rows = Object.entries(headers).map(([key, value]) => ({ key, value }));
    setHeaderRows(rows.length > 0 ? rows : [{ key: "", value: "" }]);

    setResponse(null);
    setError(null);
  } else {
    setName("");
    setMethod("GET");
    setUrl("");
    setBody("");
    setHeaderRows([{key: "", value: ""}]);
    setResponse(null);
    setError(null);
  }
}, [loadedRequest]);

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

  const handleSend = async () => {
    setIsLoading(true);
    setResponse(null);
    setError(null);

    try {
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          url,
          headers: buildHeaders(),
          body: showBodyField ? body : undefined,
        }),
      });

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

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || "Untitled request",
          method,
          url,
          headers: buildHeaders(),
          body: showBodyField ? body : undefined,
        }),
      });

      if (res.ok) {
        onSaved();
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Request name"
        className="rounded border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      />

      <div className="flex gap-2">
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as HttpMethod)}
          className="rounded border border-zinc-300 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          {HTTP_METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://api.example.com/endpoint"
          className="flex-1 rounded border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />

        <button
          onClick={handleSend}
          disabled={isLoading || !url}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? "Sending..." : "Send"}
        </button>

        <button
          onClick={handleSave}
          disabled={isSaving || !url}
          className="rounded border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400">
          Headers
        </h3>
        <div className="flex flex-col gap-2">
          {headerRows.map((row, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={row.key}
                onChange={(e) => updateHeaderRow(index, "key", e.target.value)}
                placeholder="Header name"
                className="flex-1 rounded border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
              <input
                type="text"
                value={row.value}
                onChange={(e) => updateHeaderRow(index, "value", e.target.value)}
                placeholder="Value"
                className="flex-1 rounded border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
              <button
                onClick={() => removeHeaderRow(index)}
                className="rounded px-2 text-sm text-zinc-400 hover:text-red-500"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={addHeaderRow}
          className="mt-2 text-sm text-blue-600 hover:underline"
        >
          + Add header
        </button>
      </div>

      {showBodyField && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400">
            Body (JSON)
          </h3>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder='{"key": "value"}'
            rows={6}
            className="w-full rounded border border-zinc-300 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
      )}

      {error && (
        <div className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
          {error}
        </div>
      )}

      {response && (
        <div className="rounded border border-zinc-300 dark:border-zinc-700">
          <div className="border-b border-zinc-300 bg-zinc-100 px-3 py-2 text-sm font-medium dark:border-zinc-700 dark:bg-zinc-900">
            Status: {response.status} {response.statusText}
          </div>
          <pre className="overflow-auto p-3 text-sm">{response.body}</pre>
        </div>
      )}
    </div>
  );
}