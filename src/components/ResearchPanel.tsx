import ReactMarkdown from "react-markdown";
import type { ResearchResult } from "../types/api";

interface Props {
  research: ResearchResult;
}

export default function ResearchPanel({ research }: Props) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">Web Research</h3>
      <div className="mb-3 flex flex-wrap gap-2">
        {research.queries.map((q) => (
          <span
            key={q}
            className="rounded-full bg-white px-3 py-0.5 text-xs text-gray-600 shadow-sm ring-1 ring-gray-200"
          >
            {q}
          </span>
        ))}
      </div>
      <div className="prose prose-sm max-w-none text-gray-700 [&>ul]:mt-2 [&>ul]:space-y-2 [&>ul>li]:leading-relaxed">
        <ReactMarkdown>{research.summary}</ReactMarkdown>
      </div>
    </div>
  );
}
