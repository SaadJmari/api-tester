"use client";

import { useState, useEffect, useCallback } from "react";
import RequestBuilder from "@/components/RequestBuilder";
import Sidebar from "@/components/Sidebar";
import { request } from "http";

type SavedRequest = {
  id: number;
  name: string;
  method: string;
  url: string;
};

type FullSavedRequest = {
  id: number;
  name: string;
  method: string;
  url: string;
  headers: Record<string, string> | null;
  body: string | null;
};

export default function Home() {

  const [requests, setRequests] = useState<SavedRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<FullSavedRequest | null>(null);

  //useCallback() is used here if something actually changed, so it doesn't re-fetch infinitely
  const fetchRequests = useCallback(() => {
    setIsLoading(true);
    fetch("/api/requests")
      .then((res) => res.json())
      .then((data) => setRequests(data))
      .finally(() => setIsLoading(false))
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleSelect = (id: number) => {
    fetch(`/api/requests/${id}`)
      .then((res) => res.json())
      .then((data) => setSelectedRequest(data));
  };

  const handleDelete = (id: number) => {
  fetch(`/api/requests/${id}`, { method: "DELETE" }).then(() => {
    fetchRequests();
    if (selectedRequest?.id === id) {
      setSelectedRequest(null);
    }
  });
};

  return (
    <div className="flex h-screen">
      <aside className="w-64 border-r border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <Sidebar requests= {requests} isLoading={isLoading} onSelect={handleSelect} onDelete={handleDelete} />
      </aside>

      <main className="flex-1 p-6">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Request Builder
        </h1>
        <RequestBuilder onSaved={fetchRequests} loadedRequest={selectedRequest} />
      </main>
    </div>
  );
}