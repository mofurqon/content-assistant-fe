import { useState } from "react";
import { stagePipeline, streamDraft, stageResume, streamFinalize } from "../api/content";
import type { ContentCriteria, PipelineResponse } from "../types/api";

interface UseRunPipelineResult {
  draft: string | null;
  result: PipelineResponse | null;
  loading: boolean;
  error: string | null;
  activeNode: string | null;
  startDraft: (
    session_id: string,
    selected_idea: string,
    criteria?: ContentCriteria
  ) => Promise<void>;
  startFinalize: (session_id: string, human_feedback?: string) => Promise<void>;
}

export function useRunPipeline(): UseRunPipelineResult {
  const [draft, setDraft] = useState<string | null>(null);
  const [result, setResult] = useState<PipelineResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeNode, setActiveNode] = useState<string | null>(null);

  async function startDraft(
    session_id: string,
    selected_idea: string,
    criteria?: ContentCriteria
  ): Promise<void> {
    setDraft(null);
    setResult(null);
    setLoading(true);
    setError(null);
    setActiveNode(null);
    try {
      await stagePipeline(session_id, selected_idea, criteria);
      const d = await streamDraft(session_id, undefined, (name) => setActiveNode(name));
      setDraft(d);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Draft generation failed");
    } finally {
      setLoading(false);
      setActiveNode(null);
    }
  }

  async function startFinalize(session_id: string, human_feedback?: string): Promise<void> {
    setResult(null);
    setLoading(true);
    setError(null);
    setActiveNode(null);
    try {
      await stageResume(session_id, human_feedback);
      const res = await streamFinalize(session_id, undefined, (name) => setActiveNode(name));
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Finalization failed");
    } finally {
      setLoading(false);
      setActiveNode(null);
    }
  }

  return { draft, result, loading, error, activeNode, startDraft, startFinalize };
}
