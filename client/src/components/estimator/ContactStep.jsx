export default function ContactStep({ contact, onChange, errors }) {
  const field = (key, label, type = 'text') => (
    <div className="flex flex-col gap-2">
      <label className="text-lg font-semibold text-ink">{label}</label>
      <input
        type={type}
        value={contact[key] ?? ''}
        onChange={(e) => onChange(key, e.target.value)}
        className={`p-4 rounded-lg border-2 bg-white text-lg focus:outline-none focus:border-brick transition ${
          errors?.[key] ? 'border-brick' : 'border-sandline'
        }`}
      />
      {errors?.[key] ? <p className="text-brick text-sm">{errors[key]}</p> : null}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-display text-ink">Last step — where should we send this?</h2>
        <p className="text-slate/70 mt-1">
          We'll show you your estimate right away, and Northline can follow up if you'd like a firm quote.
        </p>
      </div>
      {field('name', 'Full name')}
      {field('phone', 'Phone number', 'tel')}
      {field('email', 'Email (optional)', 'email')}
    </div>
  );
}
