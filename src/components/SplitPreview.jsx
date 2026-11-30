import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatRs } from '../utils/format.js';
import { MemberAvatar } from './MemberAvatar.jsx';

export function SplitPreview({
  amount,
  paidById,
  members,
  splits,
  isValid,
  validationMessage,
}) {
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const payer = memberMap.get(paidById);
  const splitMap = new Map(splits.map((s) => [s.memberId, s]));

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Live split preview
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {payer
              ? `${payer.name} pays ${formatRs(amount)} upfront`
              : 'Enter an amount to preview shares'}
          </p>
        </div>
        <span className="font-mono text-base font-semibold text-slate-900 tabular-nums shrink-0">
          {formatRs(amount)}
        </span>
      </div>

      {/* Validation Status */}
      <div
        role="status"
        className={`mt-4 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
          amount <= 0
            ? 'bg-slate-50 text-slate-600'
            : isValid
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
        }`}
      >
        {amount <= 0 ? (
          <span>Enter an expense amount above Rs 0 to calculate each share.</span>
        ) : isValid ? (
          <>
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Balanced split — totals match {formatRs(amount)}</span>
          </>
        ) : (
          <>
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{validationMessage ?? 'Shares do not match total amount'}</span>
          </>
        )}
      </div>

      {/* Per-member share breakdown */}
      <div className="mt-5 divide-y divide-slate-100">
        {members.map((member) => {
          const entry = splitMap.get(member.id);
          const share = entry?.amount ?? 0;
          const pct = entry?.percent ?? 0;
          const isPayer = member.id === paidById;
          const netEffect = (isPayer ? amount : 0) - share;

          return (
            <div key={member.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MemberAvatar
                    name={member.name}
                    colour={member.avatarColour}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {member.name}
                      </span>
                      {isPayer && (
                        <span className="text-[11px] font-medium text-indigo-600 shrink-0">
                          Payer
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {pct.toFixed(1).replace(/\.0$/, '')}% of total
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatRs(share)}
                  </p>
                  {amount > 0 && (
                    <p
                      className={`text-[11px] font-medium tabular-nums ${
                        netEffect > 0.01
                          ? 'text-emerald-600'
                          : netEffect < -0.01
                            ? 'text-rose-600'
                            : 'text-slate-400'
                      }`}
                    >
                      {netEffect > 0.01
                        ? `Gets ${formatRs(netEffect)}`
                        : netEffect < -0.01
                          ? `Owes ${formatRs(Math.abs(netEffect))}`
                          : 'Even'}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-150"
                  style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
