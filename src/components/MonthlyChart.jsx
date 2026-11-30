import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMonthLabel, formatRs } from '../utils/format.js';

export function MonthlyChart({ expenses, title = 'Spending over time' }) {
  const data = useMemo(() => {
    const byMonth = new Map();

    for (const exp of expenses) {
      if (!exp.date || exp.date.length < 7) continue;
      const ym = exp.date.slice(0, 7);
      byMonth.set(ym, (byMonth.get(ym) ?? 0) + exp.amount);
    }

    return Array.from(byMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([monthKey, total]) => ({
        monthKey,
        label: formatMonthLabel(monthKey),
        total: Math.round(total),
      }));
  }, [expenses]);

  const formatCompactAxis = (value) => {
    if (value >= 1000) {
      return `${Math.round(value / 1000)}k`;
    }
    return String(value);
  };

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70 flex flex-col">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Monthly shared expenses across all groups (Rs)
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-1 min-h-56 items-center justify-center text-sm text-slate-500">
          Add expenses to see monthly spending trends.
        </div>
      ) : (
        <div className="mt-5 h-56 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              barCategoryGap="32%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={formatCompactAxis}
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: '#f1f5f9' }}
                formatter={(value) => [formatRs(Number(value)), 'Total spent']}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="total"
                fill="#4f46e5"
                radius={[8, 8, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
