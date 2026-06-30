export interface ContentCriteria {
  target_audience?: string;
  content_type?: string;
  tone?: string;
}

export interface EvalResult {
  scores: Record<string, number>;
  average: number;
  reasoning: string;
}

export interface ResearchResult {
  queries: string[];
  summary: string;
}

export interface PipelineResponse {
  idea: string;
  draft: string;
  evaluations: EvalResult[];
  research: ResearchResult;
  article: string;
  image_prompt: string;
}

export type SseEvent =
  | { type: "token"; content: string }
  | { type: "node"; name: string }
  | { type: "interrupted"; ideas: string[] }
  | { type: "awaiting_feedback"; draft: string }
  | { type: "done"; result: PipelineResponse };
