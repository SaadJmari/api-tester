import type { RequestHistoryEntry, SavedRequestSummary } from "@/lib/request-types";

type SidebarProps = {
  requests: SavedRequestSummary[];
  history: RequestHistoryEntry[];
  isLoading: boolean;
  isHistoryLoading: boolean;
  onSelect: (id: number) => void;
  onSelectHistory: (entry: RequestHistoryEntry) => void;
  onDelete: (id: number) => void;
};

export default function Sidebar({ requests, history, isLoading, isHistoryLoading, onSelect, onSelectHistory, onDelete }: SidebarProps) {
  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400 dark:text-zinc-500">Collections</h2>
        <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">{requests.length}</span>
      </div>
      <div className="mb-2 flex items-center gap-2 px-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
        <span className="grid size-6 place-items-center rounded-lg bg-violet-100 text-xs text-violet-700 dark:bg-violet-950 dark:text-violet-300">↗</span>
        Saved requests
      </div>

      {isLoading && <p className="mt-3 px-2 text-xs text-zinc-400">Loading requests...</p>}

      {!isLoading && requests.length === 0 && (
        <p className="mt-3 rounded-xl border border-dashed border-zinc-300 px-3 py-4 text-xs leading-relaxed text-zinc-400 dark:border-zinc-700">Your saved requests will show up here.</p>
      )}

      <ul className="mt-2 flex flex-col gap-1.5">
        {requests.map((req) => (
          <li
            key={req.id}
            className="group flex items-center justify-between rounded-xl border border-transparent px-2.5 py-2 text-sm transition hover:border-zinc-200 hover:bg-white/80 hover:shadow-sm dark:hover:border-zinc-800 dark:hover:bg-zinc-900"
          >
            <button
              onClick={() => onSelect(req.id)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
            >
              <span className="shrink-0 rounded-md bg-zinc-100 px-1.5 py-1 font-mono text-[9px] font-bold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                {req.method}
              </span>
              <span className="truncate text-xs font-medium text-zinc-700 dark:text-zinc-300">{req.name}</span>
            </button>

            <button
              onClick={() => onDelete(req.id)}
              aria-label={`Delete ${req.name}`}
              className="ml-2 rounded-md px-1.5 text-zinc-400 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 dark:hover:bg-red-950/50"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="mb-3 mt-8 flex items-center justify-between px-1">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400 dark:text-zinc-500">Recent history</h2>
        <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">{history.length}</span>
      </div>
      {isHistoryLoading && <p className="px-2 text-xs text-zinc-400">Loading history...</p>}
      {!isHistoryLoading && history.length === 0 && (
        <p className="rounded-xl border border-dashed border-zinc-300 px-3 py-4 text-xs leading-relaxed text-zinc-400 dark:border-zinc-700">Sent requests will appear here.</p>
      )}
      <ul className="flex flex-col gap-1.5">
        {history.map((entry) => (
          <li key={entry.id}>
            <button
              onClick={() => onSelectHistory(entry)}
              title={`${entry.method} ${entry.url}`}
              className="group flex w-full items-start gap-2 rounded-xl border border-transparent px-2.5 py-2 text-left transition hover:border-zinc-200 hover:bg-white/80 hover:shadow-sm dark:hover:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <span className="mt-0.5 shrink-0 rounded-md bg-zinc-100 px-1.5 py-1 font-mono text-[9px] font-bold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">{entry.method}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-medium text-zinc-700 dark:text-zinc-300">{entry.url}</span>
                <span className="mt-1 block text-[10px] text-zinc-400">
                  {entry.status === null ? "No response" : `Status ${entry.status}`} · {new Date(entry.createdAt).toLocaleString()}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
