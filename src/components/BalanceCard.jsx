import { ArrowRight } from 'lucide-react';
import { formatRs } from '../utils/format.js';
import { MemberAvatar } from './MemberAvatar.jsx';

export function BalanceCard({
  name,
  avatarColour,
  net,
  subtitle,
  isCurrentUser = false,
  positiveLabel = 'Gets back',
  negativeLabel = 'Owes',
  onSettle,
  settleLabel = 'Settle up',
}) {
  const isPositive = net > 0.005;
  const isNegative = net < -0.005;

  const statusText = isPositive
    ? positiveLabel
    : isNegative
      ? negativeLabel
      : 'Settled';

  const amountClass = isPositive
    ? 'text-emerald-600'
    : isNegative
      ? 'text-rose-600'
      : 'text-slate-500';

  return (
    <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3 min-w-0">
        <MemberAvatar name={name} colour={avatarColour} size="md" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-slate-900 truncate">
              {name}
            </p>
            {isCurrentUser && (
              <span className="text-xs font-medium text-indigo-600 shrink-0">
                You
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 truncate">
            {subtitle ?? statusText}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <p
            className={`font-mono text-sm font-semibold tabular-nums ${amountClass}`}
          >
            {isPositive || isNegative ? formatRs(Math.abs(net)) : 'Rs 0'}
          </p>
          <p className="text-[11px] text-slate-500">{statusText}</p>
        </div>

        {onSettle && (isPositive || isNegative) && (
          <button
            type="button"
            onClick={onSettle}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <span>{settleLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
