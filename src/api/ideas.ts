import { apiFetch, openSseGet } from "./client";

async function createIdeasSession(topic: string): Promise<string> {
  const res = await apiFetch<{ session_id: string }>("/v1/ideas", {
    method: "POST",
    body: JSON.stringify({ topic }),
  });
  return res.session_id;
}

async function streamIdeas(
  sessionId: string,
  onToken?: (token: string) => void
): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const es = openSseGet(
      `/v1/ideas/${sessionId}/stream`,
      (event) => {
        if (event.type === "token") onToken?.(event.content);
        else if (event.type === "interrupted") {
          es.close();
          resolve(event.ideas);
        }
      },
      () => reject(new Error("Ideas stream failed"))
    );
  });
}

export async function generateIdeas(
  topic: string,
  onToken?: (token: string) => void
): Promise<{ ideas: string[]; session_id: string }> {
  const session_id = await createIdeasSession(topic);
  const ideas = await streamIdeas(session_id, onToken);
  return { ideas, session_id };
}
