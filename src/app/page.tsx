import RequestBuilder from "@/components/RequestBuilder";
import Sidebar from "@/components/Sidebar";

export default function Home() {
  return (
    <div className="flex h-screen">
      <aside className="w-64 border-r border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <Sidebar />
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