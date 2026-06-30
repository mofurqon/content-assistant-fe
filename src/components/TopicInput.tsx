interface Props {
  onSubmit: (topic: string) => void;
  loading: boolean;
}

export default function TopicInput({ onSubmit, loading }: Props) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const topic = (form.elements.namedItem("topic") as HTMLInputElement).value.trim();
    if (topic) onSubmit(topic);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label htmlFor="topic" className="text-sm font-medium text-gray-700">
        What topic would you like to write about?
      </label>
      <input
        id="topic"
        name="topic"
        type="text"
        placeholder="e.g. The future of renewable energy"
        disabled={loading}
        autoFocus
        className="rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:bg-gray-100"
      />
      <button
        type="submit"
        disabled={loading}
        className="inline-flex self-start items-center gap-2 rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {loading && (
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
        )}
        {loading ? "Generating ideas…" : "Generate Ideas"}
      </button>
    </form>
  );
}
