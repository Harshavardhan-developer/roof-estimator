import { useState } from 'react';

// Deliberately spreadsheet-plain: labeled text/number inputs and toggle
// switches, no jargon, so Marcus (non-technical) can use it without a
// walkthrough. Local edits are held in state and only sent to the server
// when "Save changes" is pressed.
export default function ConfigEditor({ config, onSave, saving, savedMessage }) {
  const [draft, setDraft] = useState(config);

  function updateQuestion(qIndex, patch) {
    setDraft((prev) => {
      const questions = [...prev.questions];
      questions[qIndex] = { ...questions[qIndex], ...patch };
      return { ...prev, questions };
    });
  }

  function updateOption(qIndex, oIndex, patch) {
    setDraft((prev) => {
      const questions = [...prev.questions];
      const options = [...questions[qIndex].options];
      options[oIndex] = { ...options[oIndex], ...patch };
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  }

  function updateModifier(key, value) {
    setDraft((prev) => ({
      ...prev,
      modifiers: { ...prev.modifiers, [key]: Number(value) }
    }));
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="bg-white/70 border border-sandline rounded-xl p-6">
        <h3 className="font-display text-lg text-ink mb-4">Global settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <LabeledNumber
            label="Waste factor (e.g. 0.10 = 10%)"
            value={draft.modifiers.waste_factor}
            onChange={(v) => updateModifier('waste_factor', v)}
            step="0.01"
          />
          <LabeledNumber
            label="Permit flat fee ($)"
            value={draft.modifiers.permit_flat_fee}
            onChange={(v) => updateModifier('permit_flat_fee', v)}
          />
          <LabeledNumber
            label="Estimate range spread (%)"
            value={draft.modifiers.range_spread_pct}
            onChange={(v) => updateModifier('range_spread_pct', v)}
          />
        </div>
      </section>

      {draft.questions.map((q, qIndex) => (
        <section key={q.key} className="bg-white/70 border border-sandline rounded-xl p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <label className="text-xs uppercase tracking-wide text-slate/60">Question label</label>
              <input
                value={q.label}
                onChange={(e) => updateQuestion(qIndex, { label: e.target.value })}
                className="w-full mt-1 p-2 border-2 border-sandline rounded-lg font-semibold"
              />
            </div>
            <ToggleSwitch
              checked={q.active}
              onChange={(checked) => updateQuestion(qIndex, { active: checked })}
              label={q.active ? 'Shown to customers' : 'Hidden'}
            />
          </div>

          {q.type === 'number' && (
            <div className="grid grid-cols-2 gap-4 max-w-sm">
              <LabeledNumber label="Minimum" value={q.min} onChange={(v) => updateQuestion(qIndex, { min: Number(v) })} />
              <LabeledNumber label="Maximum" value={q.max} onChange={(v) => updateQuestion(qIndex, { max: Number(v) })} />
            </div>
          )}

          {q.type === 'select' && (
            <div className="flex flex-col gap-3 mt-2">
              {q.options.map((opt, oIndex) => (
                <div key={opt.value} className="flex flex-wrap items-center gap-3 bg-sand/60 rounded-lg p-3">
                  <span className="min-w-[10rem] text-sm">{opt.label}</span>
                  {'rate_per_sqft' in opt && opt.rate_per_sqft !== undefined && (
                    <LabeledNumber
                      compact
                      label="$/sq ft"
                      value={opt.rate_per_sqft}
                      onChange={(v) => updateOption(qIndex, oIndex, { rate_per_sqft: Number(v) })}
                      step="0.01"
                    />
                  )}
                  {'multiplier' in opt && opt.multiplier !== undefined && (
                    <LabeledNumber
                      compact
                      label="Multiplier"
                      value={opt.multiplier}
                      onChange={(v) => updateOption(qIndex, oIndex, { multiplier: Number(v) })}
                      step="0.01"
                    />
                  )}
                  {'tear_off_per_sqft' in opt && opt.tear_off_per_sqft !== undefined && (
                    <LabeledNumber
                      compact
                      label="Tear-off $/sq ft"
                      value={opt.tear_off_per_sqft}
                      onChange={(v) => updateOption(qIndex, oIndex, { tear_off_per_sqft: Number(v) })}
                      step="0.01"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      ))}

      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(draft)}
          className="px-6 py-3 rounded-lg bg-brick text-white font-semibold hover:bg-brickdark transition disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        {savedMessage ? <span className="text-sm text-slate/70">{savedMessage}</span> : null}
      </div>
    </div>
  );
}

function LabeledNumber({ label, value, onChange, step = '1', compact }) {
  return (
    <label className={`flex flex-col gap-1 ${compact ? 'w-36' : ''}`}>
      <span className="text-xs uppercase tracking-wide text-slate/60">{label}</span>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="p-2 border-2 border-sandline rounded-lg bg-white"
      />
    </label>
  );
}

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 shrink-0"
    >
      <span
        className={`w-11 h-6 rounded-full transition relative ${checked ? 'bg-brick' : 'bg-sandline'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            checked ? 'translate-x-5' : ''
          }`}
        />
      </span>
      <span className="text-xs text-slate/70 w-24 text-left">{label}</span>
    </button>
  );
}
