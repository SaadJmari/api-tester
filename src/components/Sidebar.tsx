type SavedRequest = {
    id: number;
    name: string;
    method: string;
    url: string;
};

type SidebarProps = {
    requests: SavedRequest[];
    isLoading: Boolean;
}

export default function Sidebar({ requests, isLoading}: SidebarProps) {
    

    return (
        <div>
            <h2 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                Saved Requests
            </h2>

            {isLoading && (
                <p className="mt-2 text-sm text-sinc-400">Loading...</p>
            )}

            {!isLoading && requests.length === 0 && (
                <p className="mt-2 text-sm text-zinc-400">No saved requests yet</p>
            )}

            <ul className="mt-2 flex flex-col gap-1">
                {requests.map((req) => (
                    <li
                        key={req.id}
                        className="cursor-pointer rounded px-2 py-1.5 text-sm hover:bg-zinc-200 dark:bg-zinc-800"
                        >
                            <span className="mr-2 font-mono text-xs text-zinc-500">
                                {req.method}
                            </span>
                            {req.name}
                    </li>
                ))}
            </ul>
        </div>    
    )
}