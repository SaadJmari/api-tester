import RequestBuilder from "@/components/RequestBuilder";

export default function Home() {
  return (
    <div className="flex h-screen">
      <aside className="w-64 border-r border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
          Saved Requests
        </h2>
        {/* Saved requests list will go here later */}
      </aside>

      <main className="flex-1 p-6">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Request Builder
        </h1>
        <RequestBuilder />
      </main>
    </div>
  );
}