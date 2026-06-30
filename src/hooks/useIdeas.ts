import { useState } from "react";
import { generateIdeas } from "../api/ideas";

interface UseIdeasResult {
  ideas: string[];
  sessionId: string | null;
  loading: boolean;
  error: string | null;
  fetchIdeas: (topic: string) => Promise<void>;
}

export function useIdeas(): UseIdeasResult {
  const [ideas, setIdeas] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchIdeas(topic: string): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      const res = await generateIdeas(topic);
      setIdeas(res.ideas);
      setSessionId(res.session_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate ideas");
    } finally {
      setLoading(false);
    }
  }

  return { ideas, sessionId, loading, error, fetchIdeas };
}
