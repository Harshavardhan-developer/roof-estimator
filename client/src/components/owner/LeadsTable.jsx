import { Fragment, useState } from 'react';

const formatMoney = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export default function LeadsTable({ leads }) {
  const [expanded, setExpanded] = useState(null);

  if (leads.length === 0) {
    return <p className="text-slate/70">No leads yet — they'll show up here as homeowners submit the estimator.</p>;
  }

  return (
    <div className="overflow-x-auto bg-white/70 border border-sandline rounded-xl">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b border-sandline text-slate/60 uppercase text-xs tracking-wide">
            <th className="p-3">Name</th>
            <th className="p-3">Phone</th>
            <th className="p-3">Submitted</th>
            <th className="p-3">Estimate range</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <Fragment key={lead._id}>
              <tr className="border-b border-sandline/60">
                <td className="p-3 font-semibold">{lead.name}</td>
                <td className="p-3">{lead.phone}</td>
                <td className="p-3">{new Date(lead.captured_at).toLocaleDateString()}</td>
                <td className="p-3">
                  {formatMoney(lead.estimate_low)} – {formatMoney(lead.estimate_high)}
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    className="text-brick font-semibold"
                    onClick={() => setExpanded(expanded === lead._id ? null : lead._id)}
                  >
                    {expanded === lead._id ? 'Hide' : 'Details'}
                  </button>
                </td>
              </tr>
              {expanded === lead._id && (
                <tr className="bg-sand/50">
                  <td colSpan={5} className="p-4">
                    <div className="flex flex-wrap gap-x-8 gap-y-1 text-slate/80">
                      {Object.entries(lead.answers).map(([key, value]) => (
                        <span key={key}>
                          <span className="font-semibold">{key}:</span> {String(value)}
                        </span>
                      ))}
                      {lead.email ? (
                        <span>
                          <span className="font-semibold">email:</span> {lead.email}
                        </span>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
