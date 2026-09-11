"use client";

import { useState } from "react";

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
type HttpMethod = (typeof HTTP_METHODS)[number];

type ProxyResponse = {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    body: string;
};

export default function RequestBuilder() {
    const [method, setMethod] = useState<HttpMethod>("GET");
    const [url, setUrl] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [response, setResponse] = useState<ProxyResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSend = async () => {
        setIsLoading(true);
        setResponse(null);
        setError(null);

        try {
            const res = await fetch("/api/proxy", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({method, url}),
            });

            const data = await res.json();

            if(!res.ok) {
                setError(data.error ?? "Something went wrong");
            } else {
                setResponse(data);
            }
        } catch(err) {
            setError(err instanceof Error ? err.message : "Request failed")
        } finally {
            setIsLoading(false);
        }
    };

    return (
    <div className="flex flex-col gap-4">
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
      </div>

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
