import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatRs, GROUP_COLOUR_STYLES } from '../utils/format.js';
import { MemberAvatar } from './MemberAvatar.jsx';

export function GroupCard({
  group,
  totalSpent,
  expenseCount,
  userNetBalance,
  pendingSettlementsCount,
}) {
  const theme = GROUP_COLOUR_STYLES[group.colour] ?? GROUP_COLOUR_STYLES.indigo;
  const visibleMembers = group.members.slice(0, 5);
  const extraCount = Math.max(0, group.members.length - visibleMembers.length);

  let balanceLabel = 'All settled up';
  let balanceTone = 'text-slate-500';
  if (userNetBalance !== null && userNetBalance !== undefined) {
    if (userNetBalance > 0.01) {
      balanceLabel = `You are owed ${formatRs(userNetBalance)}`;
      balanceTone = 'text-emerald-600';
    } else if (userNetBalance < -0.01) {
      balanceLabel = `You owe ${formatRs(Math.abs(userNetBalance))}`;
      balanceTone = 'text-rose-600';
    }
  } else {
    balanceLabel =
      pendingSettlementsCount === 0
        ? 'All settled up'
        : `${pendingSettlementsCount} transfer${pendingSettlementsCount === 1 ? '' : 's'} to settle`;
  }

  return (
    <Link
      to={`/groups/${group.id}`}
      className="group block rounded-2xl bg-white p-5 shadow-sm border border-slate-200/70 hover:border-indigo-300/80 hover:shadow-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${theme.swatch}`}
            aria-hidden="true"
          >
            {group.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
              {group.name}
            </h3>
            <p className="text-xs text-slate-500">
              {group.members.length} members · {expenseCount}{' '}
              {expenseCount === 1 ? 'expense' : 'expenses'}
            </p>
          </div>
        </div>

        <ArrowUpRight
          className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0 mt-1"
          aria-hidden="true"
        />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
        <div className="flex -space-x-2">
          {visibleMembers.map((member) => (
            <MemberAvatar
              key={member.id}
              name={member.name}
              colour={member.avatarColour}
              size="sm"
            />
          ))}
          {extraCount > 0 && (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 ring-2 ring-white">
              +{extraCount}
            </span>
          )}
        </div>

        <div className="text-right">
          <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
            {formatRs(totalSpent)}
          </p>
          <p className={`text-xs font-medium tabular-nums ${balanceTone}`}>
            {balanceLabel}
          </p>
        </div>
      </div>
    </Link>
  );
}
