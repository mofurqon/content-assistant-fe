import { apiFetch, openSseGet } from "./client";
import type { ContentCriteria, PipelineResponse } from "../types/api";

export async function stagePipeline(
  sessionId: string,
  selectedIdea: string,
  criteria?: ContentCriteria
): Promise<void> {
  await apiFetch(`/v1/pipeline/${sessionId}`, {
    method: "POST",
    body: JSON.stringify({
      selected_idea: selectedIdea,
      ...(criteria !== undefined && { criteria }),
    }),
  });
}

export async function streamDraft(
  sessionId: string,
  onToken?: (token: string) => void,
  onNode?: (name: string) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const es = openSseGet(
      `/v1/pipeline/${sessionId}/stream`,
      (event) => {
        if (event.type === "token") onToken?.(event.content);
        else if (event.type === "node") onNode?.(event.name);
        else if (event.type === "awaiting_feedback") {
          es.close();
          resolve(event.draft);
        }
      },
      () => reject(new Error("Draft stream failed"))
    );
  });
}

export async function stageResume(
  sessionId: string,
  humanFeedback?: string
): Promise<void> {
  await apiFetch(`/v1/pipeline/${sessionId}/resume`, {
    method: "POST",
    body: JSON.stringify({ human_feedback: humanFeedback ?? "" }),
  });
}

export async function streamFinalize(
  sessionId: string,
  onToken?: (token: string) => void,
  onNode?: (name: string) => void
): Promise<PipelineResponse> {
  return new Promise((resolve, reject) => {
    const es = openSseGet(
      `/v1/pipeline/${sessionId}/stream`,
      (event) => {
        if (event.type === "token") onToken?.(event.content);
        else if (event.type === "node") onNode?.(event.name);
        else if (event.type === "done") {
          es.close();
          resolve(event.result);
        }
      },
      () => reject(new Error("Finalize stream failed"))
    );
  });
}
