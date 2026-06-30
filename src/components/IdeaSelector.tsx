interface Props {
  ideas: string[];
  selected: string;
  onChange: (idea: string) => void;
  onConfirm: () => void;
  onRegenerate: () => void;
  regenerating: boolean;
}

export default function IdeaSelector({
  ideas,
  selected,
  onChange,
  onConfirm,
  onRegenerate,
  regenerating,
}: Props) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-medium text-gray-700">Select a content idea:</p>
      <ul className="flex flex-col gap-2">
        {ideas.map((idea) => (
          <li key={idea}>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 has-[:checked]:border-brand-400 has-[:checked]:bg-brand-50">
              <input
                type="radio"
                name="idea"
                value={idea}
                checked={selected === idea}
                onChange={() => onChange(idea)}
                disabled={regenerating}
                className="mt-0.5 accent-brand-600"
              />
              <span className="text-sm text-gray-800">{idea}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={onConfirm}
          disabled={!selected || regenerating}
          className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          Continue
        </button>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={regenerating}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          {regenerating ? (
            <svg
              className="h-4 w-4 animate-spin"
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
          ) : (
            <svg
              className="h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          )}
          {regenerating ? "Regenerating…" : "Regenerate ideas"}
        </button>
      </div>
    </div>
  );
}
