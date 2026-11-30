import { useMemo, useState } from 'react';
import { RotateCcw, Search, Trash2 } from 'lucide-react';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal.jsx';
import { ExpenseCard } from '../components/ExpenseCard.jsx';
import { MemberAvatar } from '../components/MemberAvatar.jsx';
import { useExpenses } from '../context/ExpenseContext.jsx';
import {
  EXPENSE_CATEGORIES,
  formatRs,
  formatShortDate,
} from '../utils/format.js';

export function ActivityPage() {
  const {
    groups,
    expenses,
    settlements,
    allMemberNames,
    getCurrentUserMemberInGroup,
    deleteExpense,
    deleteSettlement,
  } = useExpenses();

  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [memberFilter, setMemberFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [itemType, setItemType] = useState('all');

  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [settlementToDelete, setSettlementToDelete] = useState(null);

  const groupMap = useMemo(
    () => new Map(groups.map((g) => [g.id, g])),
    [groups],
  );

  const hasActiveFilters = Boolean(
    query.trim() ||
      groupFilter !== 'all' ||
      memberFilter !== 'all' ||
      categoryFilter !== 'all' ||
      dateFrom ||
      dateTo ||
      itemType !== 'all',
  );

  const clearFilters = () => {
    setQuery('');
    setGroupFilter('all');
    setMemberFilter('all');
    setCategoryFilter('all');
    setDateFrom('');
    setDateTo('');
    setItemType('all');
  };

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const targetMember = memberFilter.toLowerCase();
    const list = [];

    if (itemType === 'all' || itemType === 'expenses') {
      for (const exp of expenses) {
        if (groupFilter !== 'all' && exp.groupId !== groupFilter) continue;
        if (categoryFilter !== 'all' && exp.category !== categoryFilter) continue;
        if (dateFrom && exp.date < dateFrom) continue;
        if (dateTo && exp.date > dateTo) continue;

        const group = groupMap.get(exp.groupId);
        const members = group?.members ?? [];

        if (memberFilter !== 'all') {
          const involved = members.some(
            (m) =>
              m.name.toLowerCase() === targetMember &&
              (m.id === exp.paidBy ||
                exp.splits.some((s) => s.memberId === m.id && s.amount > 0)),
          );
          if (!involved) continue;
        }

        if (q) {
          const payerName =
            members.find((m) => m.id === exp.paidBy)?.name.toLowerCase() ?? '';
          const groupName = group?.name.toLowerCase() ?? '';
          const matches =
            exp.title.toLowerCase().includes(q) ||
            (exp.note?.toLowerCase().includes(q) ?? false) ||
            exp.category.toLowerCase().includes(q) ||
            payerName.includes(q) ||
            groupName.includes(q);
          if (!matches) continue;
        }

        list.push({ kind: 'expense', date: exp.date, data: exp });
      }
    }

    if (
      (itemType === 'all' || itemType === 'settlements') &&
      categoryFilter === 'all'
    ) {
      for (const st of settlements) {
        if (groupFilter !== 'all' && st.groupId !== groupFilter) continue;
        if (dateFrom && st.date < dateFrom) continue;
        if (dateTo && st.date > dateTo) continue;

        const group = groupMap.get(st.groupId);
        const members = group?.members ?? [];
        const fromM = members.find((m) => m.id === st.from);
        const toM = members.find((m) => m.id === st.to);

        if (memberFilter !== 'all') {
          const matchesMember =
            fromM?.name.toLowerCase() === targetMember ||
            toM?.name.toLowerCase() === targetMember;
          if (!matchesMember) continue;
        }

        if (q) {
          const groupName = group?.name.toLowerCase() ?? '';
          const matches =
            'settlement'.includes(q) ||
            (fromM?.name.toLowerCase().includes(q) ?? false) ||
            (toM?.name.toLowerCase().includes(q) ?? false) ||
            groupName.includes(q);
          if (!matches) continue;
        }

        list.push({ kind: 'settlement', date: st.date, data: st });
      }
    }

    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [
    expenses,
    settlements,
    groupMap,
    itemType,
    groupFilter,
    memberFilter,
    categoryFilter,
    dateFrom,
    dateTo,
    query,
  ]);

  const matchingExpenseSum = useMemo(
    () =>
      items.reduce(
        (sum, item) => (item.kind === 'expense' ? sum + item.data.amount : sum),
        0,
      ),
    [items],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Activity
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search and filter every shared expense and recorded settlement.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter by activity type"
          className="inline-flex rounded-xl bg-slate-200/70 p-1 self-start sm:self-auto"
        >
          {[
            { value: 'all', label: 'All' },
            { value: 'expenses', label: 'Expenses' },
            { value: 'settlements', label: 'Settlements' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={itemType === opt.value}
              onClick={() => setItemType(opt.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                itemType === opt.value
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Panel */}
      <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200/70 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-4">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, note, person..."
              aria-label="Search activity"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <select
            aria-label="Filter by group"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="md:col-span-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="all">All groups</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by member"
            value={memberFilter}
            onChange={(e) => setMemberFilter(e.target.value)}
            className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="all">All members</option>
            {allMemberNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="md:col-span-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="all">All categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <label className="flex items-center gap-2">
              <span>From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="From date"
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs text-slate-800 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2">
              <span>To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="To date"
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs text-slate-800 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="tabular-nums">
              {items.length} {items.length === 1 ? 'record' : 'records'}
              {matchingExpenseSum > 0 && (
                <>
                  {' '}
                  · Expenses total{' '}
                  <strong className="font-mono font-semibold text-slate-800">
                    {formatRs(matchingExpenseSum)}
                  </strong>
                </>
              )}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
        {items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No activity found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {hasActiveFilters
                ? 'Try adjusting or resetting your active search filters.'
                : 'Expenses and settlements will appear here as you add them.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => {
              if (item.kind === 'expense') {
                const exp = item.data;
                const group = groupMap.get(exp.groupId);
                const me = group
                  ? getCurrentUserMemberInGroup(group)
                  : undefined;

                return (
                  <ExpenseCard
                    key={`exp-${exp.id}`}
                    expense={exp}
                    group={group}
                    members={group?.members ?? []}
                    currentUserMemberId={me?.id}
                    showGroupName
                    onDelete={setExpenseToDelete}
                  />
                );
              }

              const st = item.data;
              const group = groupMap.get(st.groupId);
              const fromM = group?.members.find((m) => m.id === st.from);
              const toM = group?.members.find((m) => m.id === st.to);

              return (
                <div
                  key={`stl-${st.id}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <MemberAvatar
                      name={fromM?.name ?? '?'}
                      colour={fromM?.avatarColour ?? '#059669'}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2">
                        <p className="text-sm text-slate-700">
                          <strong className="font-semibold text-slate-900">
                            {fromM?.name ?? 'Member'}
                          </strong>{' '}
                          settled up with{' '}
                          <strong className="font-semibold text-slate-900">
                            {toM?.name ?? 'Member'}
                          </strong>
                        </p>
                        {group && (
                          <>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs font-medium text-indigo-600">
                              {group.name}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Settlement payment · {formatShortDate(st.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pl-12 sm:pl-0 shrink-0">
                    <div className="text-left sm:text-right">
                      <p className="font-mono text-sm font-semibold text-emerald-600 tabular-nums">
                        {formatRs(st.amount)}
                      </p>
                      <p className="text-xs text-slate-500">Recorded payment</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSettlementToDelete(st)}
                      aria-label={`Delete settlement of ${formatRs(st.amount)}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <DeleteConfirmModal
        isOpen={Boolean(expenseToDelete)}
        title="Delete expense?"
        description={
          expenseToDelete
            ? `Remove "${expenseToDelete.title}" (${formatRs(expenseToDelete.amount)})? Group balances will update immediately.`
            : ''
        }
        confirmLabel="Delete expense"
        onCancel={() => setExpenseToDelete(null)}
        onConfirm={() => {
          if (expenseToDelete) {
            deleteExpense(expenseToDelete.id);
          }
          setExpenseToDelete(null);
        }}
      />

      <DeleteConfirmModal
        isOpen={Boolean(settlementToDelete)}
        title="Remove settlement?"
        description={
          settlementToDelete
            ? `Undo this recorded payment of ${formatRs(settlementToDelete.amount)}?`
            : ''
        }
        confirmLabel="Remove settlement"
        onCancel={() => setSettlementToDelete(null)}
        onConfirm={() => {
          if (settlementToDelete) {
            deleteSettlement(settlementToDelete.id);
          }
          setSettlementToDelete(null);
        }}
      />
    </div>
  );
}
