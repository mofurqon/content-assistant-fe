import ReactMarkdown from "react-markdown";
import EvalResults from "./EvalResults";
import ResearchPanel from "./ResearchPanel";
import type { PipelineResponse } from "../types/api";

interface Props {
  result: PipelineResponse;
}

function extractTitle(article: string): string | null {
  const match = article.match(/^#\s+(.+)/m);
  return match ? match[1].trim() : null;
}

function avgScore(evaluations: PipelineResponse["evaluations"]): number | null {
  if (!evaluations.length) return null;
  const sum = evaluations.reduce((acc, e) => acc + e.average, 0);
  return sum / evaluations.length;
}

export default function ArticleOutput({ result }: Props) {
  const title = extractTitle(result.article);
  const overallAvg = avgScore(result.evaluations);

  function handleDownload() {
    const blob = new Blob([result.article], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title ?? "article"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {title && (
            <h2 className="text-lg font-bold text-gray-900 sm:text-xl">{title}</h2>
          )}
          {overallAvg !== null && (
            <p className="mt-1 text-sm text-gray-500">
              Overall quality score:{" "}
              <span className="font-semibold text-brand-600">{overallAvg.toFixed(1)} / 5</span>
            </p>
          )}
        </div>
        <button
          onClick={handleDownload}
          className="shrink-0 rounded-lg bg-brand-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          Download .md
        </button>
      </div>

      {/* Article body */}
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <div className="prose prose-sm max-w-none text-gray-800">
          <ReactMarkdown>{result.article}</ReactMarkdown>
        </div>
      </div>

      {/* Image prompt */}
      {result.image_prompt && (
        <div className="rounded-lg border border-dashed border-brand-300 bg-brand-50 p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-600">
            Image prompt
          </p>
          <p className="text-sm text-gray-700">{result.image_prompt}</p>
        </div>
      )}

      {/* Research */}
      {(result.research.queries.length > 0 || result.research.summary) && (
        <ResearchPanel research={result.research} />
      )}

      {/* Evaluations */}
      {result.evaluations.length > 0 && (
        <EvalResults evaluations={result.evaluations} />
      )}
    </div>
  );
}
