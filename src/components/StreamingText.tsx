import ReactMarkdown from "react-markdown";

interface Props {
  text: string;
  streaming: boolean;
}

export default function StreamingText({ text, streaming }: Props) {
  return (
    <div className="relative min-h-32 rounded-lg border border-gray-200 bg-white p-4">
      {text ? (
        <div className="prose prose-sm max-w-none text-gray-800">
          <ReactMarkdown>{text}</ReactMarkdown>
        </div>
      ) : (
        streaming && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <svg
              className="h-4 w-4 animate-spin text-brand-400"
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
            Waiting for response…
          </div>
        )
      )}
      {streaming && text && (
        <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-brand-500 align-text-bottom" />
      )}
    </div>
  );
}
