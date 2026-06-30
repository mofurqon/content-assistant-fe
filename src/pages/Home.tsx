import { useEffect, useRef, useState } from "react";
import { useIdeas } from "../hooks/useIdeas";
import { useRunPipeline } from "../hooks/useRunPipeline";
import TopicInput from "../components/TopicInput";
import IdeaSelector from "../components/IdeaSelector";
import CriteriaForm from "../components/CriteriaForm";
import FeedbackForm from "../components/FeedbackForm";
import ArticleOutput from "../components/ArticleOutput";
import type { ContentCriteria, PipelineResponse } from "../types/api";

type AppState =
  | { step: "topic" }
  | { step: "ideas"; ideas: string[]; topic: string; session_id: string }
  | { step: "criteria"; idea: string; session_id: string }
  | { step: "drafting"; idea: string; session_id: string; criteria: ContentCriteria }
  | { step: "reviewing"; idea: string; session_id: string; criteria: ContentCriteria; draft: string }
  | { step: "finalizing"; idea: string; session_id: string }
  | { step: "done"; result: PipelineResponse };

const STEPS = ["Topic", "Ideas", "Criteria", "Draft", "Review", "Done"] as const;

const STEP_INDEX: Record<AppState["step"], number> = {
  topic: 0,
  ideas: 1,
  criteria: 2,
  drafting: 3,
  reviewing: 4,
  finalizing: 4,
  done: 5,
};

function StepProgress({ current }: { current: AppState["step"] }) {
  const idx = STEP_INDEX[current];
  return (
    <nav aria-label="Progress" className="mb-8">
      <ol className="flex items-center">
        {STEPS.map((label, i) => {
          const done = i < idx;
          const active = i === idx;
          return (
            <li key={label} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={[
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                    done
                      ? "bg-brand-600 text-white"
                      : active
                        ? "border-2 border-brand-600 bg-white text-brand-600"
                        : "border-2 border-gray-200 bg-white text-gray-400",
                  ].join(" ")}
                >
                  {done ? (
                    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  className={[
                    "hidden text-xs sm:block",
                    active ? "font-medium text-brand-600" : "text-gray-400",
                  ].join(" ")}
                >
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={[
                    "mb-4 h-0.5 flex-1",
                    i < idx ? "bg-brand-600" : "bg-gray-200",
                  ].join(" ")}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Breadcrumb({ label, value }: { label: string; value: string }) {
  return (
    <p className="mb-4 rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-600">
      <span className="font-medium text-gray-700">{label}:</span> {value}
    </p>
  );
}

const NODE_LABELS: Record<string, string> = {
  retrieve: "Retrieving knowledge base…",
  generate: "Writing draft…",
  evaluate: "Evaluating draft…",
  improve:  "Improving draft…",
  research: "Researching topic…",
  finalize: "Finalizing article…",
};

const NODE_ORDER = ["retrieve", "generate", "evaluate", "improve", "research", "finalize"];

function PipelineProgress({ activeNode }: { activeNode: string | null }) {
  const activeIdx = activeNode ? NODE_ORDER.indexOf(activeNode) : -1;
  const label = activeNode ? (NODE_LABELS[activeNode] ?? activeNode) : "Starting…";

  return (
    <div className="flex flex-col items-center gap-6 py-12 text-center">
      <svg
        className="h-10 w-10 animate-spin text-brand-500"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
        />
      </svg>
      <div>
        <p className="text-base font-semibold text-gray-800">{label}</p>
        <p className="mt-1 text-sm text-gray-500">
          This takes 30–60 seconds. Please wait.
        </p>
      </div>
      <div className="flex gap-1.5">
        {NODE_ORDER.map((node, i) => (
          <span
            key={node}
            className={[
              "h-1.5 w-6 rounded-full transition-colors duration-500",
              i <= activeIdx ? "bg-brand-500" : "bg-gray-200",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [state, setState] = useState<AppState>({ step: "topic" });
  const [selectedIdea, setSelectedIdea] = useState("");

  const { ideas, sessionId, loading: ideasLoading, error: ideasError, fetchIdeas } = useIdeas();
  const { draft, result: pipelineResult, loading: pipelineLoading, error: pipelineError, activeNode, startDraft, startFinalize } = useRunPipeline();

  const topicRef = useRef("");

  // After ideas load: advance from topic → ideas, or refresh the list on regenerate
  useEffect(() => {
    if (ideas.length === 0 || !sessionId) return;
    if (state.step === "topic") {
      setState({ step: "ideas", ideas, topic: topicRef.current, session_id: sessionId });
      setSelectedIdea(ideas[0] ?? "");
    } else if (state.step === "ideas") {
      setState((prev) =>
        prev.step === "ideas" ? { ...prev, ideas, session_id: sessionId } : prev
      );
      setSelectedIdea(ideas[0] ?? "");
    }
  }, [ideas, sessionId]);

  // Draft ready → reviewing
  useEffect(() => {
    if (!draft || state.step !== "drafting") return;
    setState({
      step: "reviewing",
      idea: state.idea,
      session_id: state.session_id,
      criteria: state.criteria,
      draft,
    });
  }, [draft, state]);

  // Final result ready → done
  useEffect(() => {
    if (!pipelineResult || state.step !== "finalizing") return;
    setState({ step: "done", result: pipelineResult });
  }, [pipelineResult, state]);

  async function handleTopicSubmit(topic: string) {
    topicRef.current = topic;
    await fetchIdeas(topic);
  }

  async function handleRegenerate() {
    if (topicRef.current) await fetchIdeas(topicRef.current);
  }

  function handleIdeaConfirm() {
    if (selectedIdea && state.step === "ideas") {
      setState({ step: "criteria", idea: selectedIdea, session_id: state.session_id });
    }
  }

  function handleCriteriaSubmit(criteria: ContentCriteria) {
    if (state.step !== "criteria") return;
    const { idea, session_id } = state;
    setState({ step: "drafting", idea, session_id, criteria });
    void startDraft(session_id, idea, criteria);
  }

  function handleFeedbackSubmit(feedback: string) {
    if (state.step !== "reviewing") return;
    const { idea, session_id } = state;
    setState({ step: "finalizing", idea, session_id });
    void startFinalize(session_id, feedback || undefined);
  }

  function handleReset() {
    setState({ step: "topic" });
    setSelectedIdea("");
    topicRef.current = "";
  }

  const error = ideasError ?? pipelineError;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      <header className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">AI Content Assistant</h1>
          <p className="mt-1 text-sm text-gray-500">Generate polished articles in a few steps.</p>
        </div>
        {state.step !== "topic" && (
          <button
            onClick={handleReset}
            className="shrink-0 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            ← Start over
          </button>
        )}
      </header>

      <StepProgress current={state.step} />

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <svg className="mt-0.5 h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {state.step === "topic" && (
        <section>
          <TopicInput onSubmit={handleTopicSubmit} loading={ideasLoading} />
        </section>
      )}

      {state.step === "ideas" && (
        <section>
          {state.topic && <Breadcrumb label="Topic" value={state.topic} />}
          <IdeaSelector
            ideas={state.ideas}
            selected={selectedIdea}
            onChange={setSelectedIdea}
            onConfirm={handleIdeaConfirm}
            onRegenerate={handleRegenerate}
            regenerating={ideasLoading}
          />
        </section>
      )}

      {state.step === "criteria" && (
        <section>
          <Breadcrumb label="Idea" value={state.idea} />
          <CriteriaForm onSubmit={handleCriteriaSubmit} />
        </section>
      )}

      {state.step === "drafting" && (
        <section>
          <Breadcrumb label="Idea" value={state.idea} />
          {pipelineLoading && <PipelineProgress activeNode={activeNode} />}
        </section>
      )}

      {state.step === "reviewing" && (
        <section>
          <Breadcrumb label="Idea" value={state.idea} />
          <FeedbackForm
            draft={state.draft}
            loading={pipelineLoading}
            onSubmit={handleFeedbackSubmit}
          />
        </section>
      )}

      {state.step === "finalizing" && (
        <section>
          <Breadcrumb label="Idea" value={state.idea} />
          {pipelineLoading && <PipelineProgress activeNode={activeNode} />}
        </section>
      )}

      {state.step === "done" && (
        <section>
          <ArticleOutput result={state.result} />
        </section>
      )}
    </div>
  );
}
