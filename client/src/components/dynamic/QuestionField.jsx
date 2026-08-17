// Renders a single question purely from server-provided config.
// No question key, label, option, or rate is ever hardcoded here —
// this component only knows the two generic *shapes* (number / select).
export default function QuestionField({ question, value, onChange, error }) {
  if (question.type === 'number') {
    return (
      <div className="flex flex-col gap-2">
        <label className="text-lg font-semibold text-ink">
          {question.label}
          {question.unit ? <span className="text-slate/60 font-normal"> ({question.unit})</span> : null}
        </label>
        <input
          type="number"
          inputMode="numeric"
          min={question.min}
          max={question.max}
          value={value ?? ''}
          onChange={(e) => onChange(question.key, e.target.value)}
          placeholder={
            question.min !== undefined && question.max !== undefined
              ? `Between ${question.min} and ${question.max}`
              : ''
          }
          className={`p-4 rounded-lg border-2 bg-white text-lg focus:outline-none focus:border-brick transition ${
            error ? 'border-brick' : 'border-sandline'
          }`}
        />
        {error ? <p className="text-brick text-sm">{error}</p> : null}
      </div>
    );
  }

  if (question.type === 'select') {
    return (
      <div className="flex flex-col gap-2">
        <label className="text-lg font-semibold text-ink">{question.label}</label>
        <div className="grid grid-cols-1 gap-2">
          {question.options.map((opt) => (
            <button
              type="button"
              key={opt.value}
              onClick={() => onChange(question.key, opt.value)}
              className={`text-left p-4 rounded-lg border-2 transition ${
                value === opt.value
                  ? 'border-brick bg-brick/5 font-semibold'
                  : 'border-sandline bg-white hover:border-slate/40'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {error ? <p className="text-brick text-sm">{error}</p> : null}
      </div>
    );
  }

  return (
    <p className="text-brick text-sm">Unsupported question type: {question.type}</p>
  );
}
