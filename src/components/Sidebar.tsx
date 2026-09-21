type SavedRequest = {
  id: number;
  name: string;
  method: string;
  url: string;
};

type SidebarProps = {
  requests: SavedRequest[];
  isLoading: boolean;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
};

export default function Sidebar({ requests, isLoading, onSelect, onDelete }: SidebarProps) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
        Saved Requests
      </h2>

      {isLoading && <p className="mt-2 text-sm text-zinc-400">Loading...</p>}

      {!isLoading && requests.length === 0 && (
        <p className="mt-2 text-sm text-zinc-400">No saved requests yet</p>
      )}

      <ul className="mt-2 flex flex-col gap-1">
        {requests.map((req) => (
          <li
            key={req.id}
            className="group flex items-center justify-between rounded px-2 py-1.5 text-sm hover:bg-zinc-200 dark:hover:bg-zinc-800"
          >
            <button
              onClick={() => onSelect(req.id)}
              className="flex-1 cursor-pointer text-left"
            >
              <span className="mr-2 font-mono text-xs text-zinc-500">
                {req.method}
              </span>
              {req.name}
            </button>

            <button
              onClick={() => onDelete(req.id)}
              className="ml-2 hidden text-zinc-400 hover:text-red-500 group-hover:block"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}