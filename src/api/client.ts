import type { SseEvent } from "../types/api";

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function openSseGet(
  path: string,
  onEvent: (event: SseEvent) => void,
  onError?: () => void
): EventSource {
  const es = new EventSource(`${BASE_URL}${path}`);
  es.onmessage = (e) => {
    try {
      onEvent(JSON.parse(e.data as string) as SseEvent);
    } catch {
      // ignore malformed lines
    }
  };
  es.onerror = () => {
    es.close();
    onError?.();
  };
  return es;
}
