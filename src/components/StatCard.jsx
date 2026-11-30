const VALUE_TONE_CLASSES = {
  neutral: 'text-slate-900',
  positive: 'text-emerald-600',
  negative: 'text-rose-600',
  accent: 'text-indigo-600',
};

export function StatCard({ label, value, helper, tone = 'neutral' }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200/70">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p
        className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${VALUE_TONE_CLASSES[tone] ?? VALUE_TONE_CLASSES.neutral}`}
      >
        {value}
      </p>
      {helper && <p className="mt-1.5 text-xs text-slate-500">{helper}</p>}
    </div>
  );
}
