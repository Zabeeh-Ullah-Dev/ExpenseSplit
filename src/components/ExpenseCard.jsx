import { Trash2 } from 'lucide-react';
import { formatRs, formatShortDate } from '../utils/format.js';
import { CategoryBadge } from './CategoryBadge.jsx';
import { MemberAvatar } from './MemberAvatar.jsx';

const SPLIT_LABELS = {
  equal: 'Equal split',
  percentage: 'By percentage',
  custom: 'Custom split',
};

export function ExpenseCard({
  expense,
  group,
  members,
  currentUserMemberId,
  showGroupName = false,
  onDelete,
}) {
  const payer = members.find((m) => m.id === expense.paidBy);
  const mySplit = currentUserMemberId
    ? expense.splits.find((s) => s.memberId === currentUserMemberId)
    : undefined;

  let userImpactLabel = null;
  let userImpactClass = 'text-slate-500';

  if (currentUserMemberId) {
    const paid = expense.paidBy === currentUserMemberId ? expense.amount : 0;
    const share = mySplit?.amount ?? 0;
    const diff = paid - share;

    if (diff > 0.01) {
      userImpactLabel = `You lent ${formatRs(diff)}`;
      userImpactClass = 'text-emerald-600';
    } else if (diff < -0.01) {
      userImpactLabel = `You owe ${formatRs(Math.abs(diff))}`;
      userImpactClass = 'text-rose-600';
    } else if (paid > 0 || share > 0) {
      userImpactLabel = 'Settled';
      userImpactClass = 'text-slate-500';
    }
  }

  return (
    <div className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex items-start gap-3.5 min-w-0">
        <MemberAvatar
          name={payer?.name ?? 'Unknown'}
          colour={payer?.avatarColour ?? '#64748b'}
          size="md"
          className="mt-0.5"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h4 className="text-sm font-semibold text-slate-900 truncate">
              {expense.title}
            </h4>
            {showGroupName && group && (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-medium text-indigo-600 truncate">
                  {group.name}
                </span>
              </>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span>
              Paid by{' '}
              <strong className="font-medium text-slate-700">
                {payer?.name ?? 'Member'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <CategoryBadge category={expense.category} />
            <span aria-hidden="true">·</span>
            <span>{SPLIT_LABELS[expense.splitType] ?? 'Split'}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={expense.date}>{formatShortDate(expense.date)}</time>
          </div>

          {expense.note && (
            <p className="mt-1.5 text-xs text-slate-500 line-clamp-1">
              {expense.note}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4 pl-12 sm:pl-0 shrink-0">
        <div className="text-left sm:text-right">
          <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
            {formatRs(expense.amount)}
          </p>
          {userImpactLabel && (
            <p className={`text-xs font-medium tabular-nums ${userImpactClass}`}>
              {userImpactLabel}
            </p>
          )}
        </div>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(expense)}
            aria-label={`Delete expense ${expense.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
