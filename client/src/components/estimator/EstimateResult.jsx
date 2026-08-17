const formatMoney = (n, currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 }).format(n);

export default function EstimateResult({ result, currency, businessName }) {
  return (
    <div className="flex flex-col items-center text-center gap-4 py-8">
      <span className="uppercase tracking-widest text-brick text-sm font-semibold">Your estimate</span>
      <h2 className="text-4xl md:text-5xl font-display text-ink">
        {formatMoney(result.estimate_low, currency)} – {formatMoney(result.estimate_high, currency)}
      </h2>
      <p className="text-slate/70 max-w-md">
        This range is generated from today's material rates and your answers. {businessName || 'We'} will
        follow up to confirm a firm, on-site quote.
      </p>
    </div>
  );
}
