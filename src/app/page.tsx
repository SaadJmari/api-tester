"use client";

import { useState, useEffect, useCallback } from "react";
import RequestBuilder from "@/components/RequestBuilder";
import Sidebar from "@/components/Sidebar";
import ThemeToggle from "@/components/ThemeToggle";
import type { RequestHistoryEntry, SavedRequest, SavedRequestSummary } from "@/lib/request-types";

export default function Home() {

  const [requests, setRequests] = useState<SavedRequestSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [history, setHistory] = useState<RequestHistoryEntry[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<SavedRequest | null>(null);
  const [builderVersion, setBuilderVersion] = useState(0);
  const [listError, setListError] = useState<string | null>(null);

  //useCallback() is used here if something actually changed, so it doesn't re-fetch infinitely
  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    setListError(null);
    try {
      const res = await fetch("/api/requests");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load saved requests");
      setRequests(data);
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Failed to load saved requests");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    setIsHistoryLoading(true);
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load request history");
      setHistory(data);
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Failed to load request history");
    } finally {
      setIsHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [requestsResponse, historyResponse] = await Promise.all([
          fetch("/api/requests"),
          fetch("/api/history"),
        ]);
        const [requestsData, historyData] = await Promise.all([requestsResponse.json(), historyResponse.json()]);
        if (!requestsResponse.ok) throw new Error(requestsData.error ?? "Failed to load saved requests");
        if (!historyResponse.ok) throw new Error(historyData.error ?? "Failed to load request history");
        if (active) {
          setRequests(requestsData);
          setHistory(historyData);
        }
      } catch (err) {
        if (active) setListError(err instanceof Error ? err.message : "Failed to load saved requests");
      } finally {
        if (active) {
          setIsLoading(false);
          setIsHistoryLoading(false);
        }
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  const handleSelectHistory = (entry: RequestHistoryEntry) => {
    setSelectedRequest({
      id: -entry.id,
      name: `${entry.method} ${entry.url}`,
      method: entry.method,
      url: entry.url,
      headers: entry.headers,
      body: entry.body,
    });
    setListError(null);
  };

  const startNewRequest = () => {
    setSelectedRequest(null);
    setBuilderVersion((version) => version + 1);
  };

  const handleSelect = async (id: number) => {
    try {
      const res = await fetch(`/api/requests/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load request");
      setSelectedRequest(data);
      setListError(null);
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Failed to load request");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to delete request");
      await fetchRequests();
      if (selectedRequest?.id === id) setSelectedRequest(null);
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Failed to delete request");
    }
  };

  return (
    <div className="app-shell flex min-h-screen text-zinc-900 dark:text-zinc-100">
      <aside className="app-sidebar flex w-72 shrink-0 flex-col border-r border-zinc-200/80 px-5 py-6 dark:border-zinc-800">
        <div className="mb-10 flex items-center gap-3 px-1">
          <div className="brand-mark grid size-10 place-items-center rounded-2xl text-lg font-bold text-white">A</div>
          <div>
            <p className="text-sm font-bold tracking-tight">endpoint</p>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">API workspace</p>
          </div>
        </div>
        {listError && <p role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">{listError}</p>}
        <Sidebar
          requests={requests}
          history={history}
          isLoading={isLoading}
          isHistoryLoading={isHistoryLoading}
          onSelect={handleSelect}
          onSelectHistory={handleSelectHistory}
          onDelete={handleDelete}
        />
        <div className="mt-auto rounded-2xl border border-zinc-200/80 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">A small space for big requests.</p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-500">Build, send, and keep your API calls close at hand.</p>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <header className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">Your API workbench</p>
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">Request builder</h1>
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Shape a request, send it, and inspect the response.</p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <div className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 sm:flex">
                <span className="size-2 rounded-full bg-emerald-500" /> Ready to send
              </div>
              <button
                type="button"
                onClick={startNewRequest}
                className="rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              >
                + New request
              </button>
            </div>
          </header>
          <RequestBuilder key={`${selectedRequest?.id ?? "new"}-${builderVersion}`} onSaved={fetchRequests} onSent={fetchHistory} onNewRequest={startNewRequest} loadedRequest={selectedRequest} />
        </div>
      </main>
    </div>
  );
}
