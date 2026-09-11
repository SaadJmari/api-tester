"use client";

import { useState } from "react";

const HTTP_METHODS = ["GET", "PUT", "POST", "PATCH", "DELETE"] as const;
type HttpMethod = (typeof HTTP_METHODS)[number];

export default function RequestBuilder() {
    const [method, setMethod] = useState<HttpMethod>("GET");
    const [url, setUrl] = useState("");

    const handleSend = () => {
        console.log("Sending:", method, url);
    };

    return (
        <div className="flex gap-2">
            <select 
                value={method}
                onChange={(e)=> setMethod(e.target.value as HttpMethod)}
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
                className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
                Send
            </button>
        </div>
    )
}
