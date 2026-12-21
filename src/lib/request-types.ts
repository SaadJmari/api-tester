export const HTTP_METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];
export type HeaderMap = Record<string, string>;

export type SavedRequestSummary = {
  id: number;
  name: string;
  method: HttpMethod;
  url: string;
};

export type SavedRequest = SavedRequestSummary & {
  headers: HeaderMap | null;
  body: string | null;
};

export type RequestHistoryEntry = {
  id: number;
  method: HttpMethod;
  url: string;
  headers: HeaderMap | null;
  body: string | null;
  status: number | null;
  createdAt: string;
};

export type ProxyResponse = {
  status: number;
  statusText: string;
  headers: HeaderMap;
  body: string;
};

export type SaveRequestInput = {
  name: string;
  method: HttpMethod;
  url: string;
  headers: HeaderMap;
  body?: string;
};

export type ProxyRequestInput = Omit<SaveRequestInput, "name">;
