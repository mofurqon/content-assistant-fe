import type { EvalResult } from "../types/api";

interface Props {
  evaluations: EvalResult[];
}

export default function EvalResults({ evaluations }: Props) {
  if (evaluations.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-gray-700">Evaluation Rounds</h3>
      {evaluations.map((ev, i) => (
        <div key={i} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Round {i + 1}</span>
            <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">
              avg {ev.average.toFixed(1)}
            </span>
          </div>
          <ul className="mb-2 flex flex-wrap gap-2">
            {Object.entries(ev.scores).map(([criterion, score]) => (
              <li
                key={criterion}
                className="rounded bg-white px-2 py-0.5 text-xs text-gray-700 shadow-sm ring-1 ring-gray-200"
              >
                {criterion}: <strong>{score}</strong>/5
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-600">{ev.reasoning}</p>
        </div>
      ))}
    </div>
  );
}
