import { useState } from "react";
import ReactMarkdown from "react-markdown";

interface Props {
  draft: string;
  loading: boolean;
  onSubmit: (feedback: string) => void;
}

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

export default function FeedbackForm({ draft, loading, onSubmit }: Props) {
  const [feedback, setFeedback] = useState("");

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-base font-semibold text-gray-800">Review your draft</h2>

      {/* Draft preview */}
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">Draft</p>
        <div className="max-h-64 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="prose prose-sm max-w-none text-gray-700">
            <ReactMarkdown>{draft}</ReactMarkdown>
          </div>
        </div>
      </div>

      {/* Feedback textarea */}
      <div className="flex flex-col gap-1">
        <label htmlFor="feedback" className="text-sm font-medium text-gray-700">
          Improvement feedback{" "}
          <span className="font-normal text-gray-500">(optional)</span>
        </label>
        <textarea
          id="feedback"
          rows={4}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Suggest improvements, or leave blank to finalize as-is…"
          disabled={loading}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:bg-gray-50 disabled:text-gray-400"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => onSubmit(feedback.trim())}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && <Spinner />}
          {loading ? "Running…" : "Submit feedback"}
        </button>
        <button
          onClick={() => onSubmit("")}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && <Spinner />}
          Looks good, finalize
        </button>
      </div>
    </div>
  );
}
