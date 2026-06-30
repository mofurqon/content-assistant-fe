import type { ContentCriteria } from "../types/api";

interface Props {
  onSubmit: (criteria: ContentCriteria) => void;
}

const TARGET_AUDIENCE_OPTIONS = [
  "General readers",
  "Developers / Engineers",
  "Product managers",
  "Business executives",
  "Students / Beginners",
  "Marketing professionals",
  "Data scientists",
];

const CONTENT_TYPE_OPTIONS = [
  "Article",
  "Blog post",
  "Tutorial",
  "How-to guide",
  "Listicle",
  "Technical deep-dive",
];

const TONE_OPTIONS = [
  "Professional and informative",
  "Conversational and friendly",
  "Formal and authoritative",
  "Casual and engaging",
  "Technical and precise",
  "Inspirational and motivating",
];

const SELECT_CLASS =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500";

export default function CriteriaForm({ onSubmit }: Props) {
  function getCriteria(form: HTMLFormElement): ContentCriteria {
    const get = (name: string) =>
      (form.elements.namedItem(name) as HTMLSelectElement).value || undefined;
    return {
      target_audience: get("target_audience"),
      content_type: get("content_type"),
      tone: get("tone"),
    };
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit(getCriteria(e.currentTarget));
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-sm font-medium text-gray-700">
        Configure writing criteria{" "}
        <span className="font-normal text-gray-500">(all optional — leave as default to use backend defaults)</span>
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="target_audience" className="text-xs font-medium text-gray-600">
            Target audience
          </label>
          <select id="target_audience" name="target_audience" className={SELECT_CLASS}>
            <option value="">— default (general readers) —</option>
            {TARGET_AUDIENCE_OPTIONS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="content_type" className="text-xs font-medium text-gray-600">
            Content type
          </label>
          <select id="content_type" name="content_type" className={SELECT_CLASS}>
            <option value="">— default (Article) —</option>
            {CONTENT_TYPE_OPTIONS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="tone" className="text-xs font-medium text-gray-600">
            Tone
          </label>
          <select id="tone" name="tone" className={SELECT_CLASS}>
            <option value="">— default (Professional and informative) —</option>
            {TONE_OPTIONS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Start Writing
        </button>
      </div>
    </form>
  );
}
