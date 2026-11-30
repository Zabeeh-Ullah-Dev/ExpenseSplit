import { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CATEGORY_COLORS, formatRs } from '../utils/format.js';

export function CategoryChart({ expenses, title = 'Spending by category' }) {
  const { data, total } = useMemo(() => {
    const totals = new Map();
    let grandTotal = 0;

    for (const exp of expenses) {
      totals.set(exp.category, (totals.get(exp.category) ?? 0) + exp.amount);
      grandTotal += exp.amount;
    }

    const items = Array.from(totals.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percent: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
        color: CATEGORY_COLORS[category] ?? '#64748b',
      }))
      .sort((a, b) => b.amount - a.amount);

    return { data: items, total: grandTotal };
  }, [expenses]);

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70 flex flex-col">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Share of total tracked spending
          </p>
        </div>
        <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
          {formatRs(total)}
        </span>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-1 min-h-56 items-center justify-center text-sm text-slate-500">
          No expense data yet.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center flex-1">
          <div className="sm:col-span-5 h-52 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={70}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {data.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [formatRs(Number(value)), 'Spent']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="sm:col-span-7 space-y-2.5">
            {data.slice(0, 6).map((item) => (
              <li
                key={item.category}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-700 whitespace-nowrap">
                    {item.category}
                  </span>
                </span>
                <span className="font-mono text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                  {formatRs(item.amount)}{' '}
                  <span className="text-slate-400">
                    ({Math.round(item.percent)}%)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
