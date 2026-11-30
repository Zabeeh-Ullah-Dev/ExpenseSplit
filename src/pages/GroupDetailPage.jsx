import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HandCoins,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BalanceCard } from '../components/BalanceCard.jsx';
import { CategoryChart } from '../components/CategoryChart.jsx';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal.jsx';
import { ExpenseCard } from '../components/ExpenseCard.jsx';
import { MemberAvatar } from '../components/MemberAvatar.jsx';
import { SettleUpModal } from '../components/SettleUpModal.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { useExpenses } from '../context/ExpenseContext.jsx';
import {
  EXPENSE_CATEGORIES,
  formatRs,
  formatShortDate,
  GROUP_COLOUR_STYLES,
} from '../utils/format.js';

export function GroupDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    groups,
    expenses,
    settlements,
    getGroupBalances,
    getGroupSimplifiedDebts,
    getCurrentUserMemberInGroup,
    addSettlement,
    deleteExpense,
    deleteSettlement,
    deleteGroup,
  } = useExpenses();

  const group = groups.find((g) => g.id === id);

  const [activeTab, setActiveTab] = useState('expenses');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [memberFilter, setMemberFilter] = useState('all');

  const [settleModalOpen, setSettleModalOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [settlementToDelete, setSettlementToDelete] = useState(null);
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState(false);

  const groupExpenses = useMemo(
    () =>
      expenses
        .filter((e) => e.groupId === id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, id],
  );

  const groupSettlements = useMemo(
    () =>
      settlements
        .filter((s) => s.groupId === id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [settlements, id],
  );

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return groupExpenses.filter((exp) => {
      if (categoryFilter !== 'all' && exp.category !== categoryFilter) {
        return false;
      }
      if (memberFilter !== 'all') {
        const involved =
          exp.paidBy === memberFilter ||
          exp.splits.some((s) => s.memberId === memberFilter && s.amount > 0);
        if (!involved) return false;
      }
      if (q) {
        const matchTitle = exp.title.toLowerCase().includes(q);
        const matchNote = exp.note?.toLowerCase().includes(q) ?? false;
        const matchCat = exp.category.toLowerCase().includes(q);
        if (!matchTitle && !matchNote && !matchCat) return false;
      }
      return true;
    });
  }, [groupExpenses, categoryFilter, memberFilter, searchQuery]);

  if (!group) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm border border-slate-200/70">
        <h1 className="text-xl font-bold text-slate-900">Group not found</h1>
        <p className="mt-1 text-sm text-slate-500">
          This group may have been deleted or the link is invalid.
        </p>
        <Link
          to="/groups"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Groups</span>
        </Link>
      </div>
    );
  }

  const theme = GROUP_COLOUR_STYLES[group.colour] ?? GROUP_COLOUR_STYLES.indigo;
  const balances = getGroupBalances(group.id);
  const simplifiedDebts = getGroupSimplifiedDebts(group.id);
  const me = getCurrentUserMemberInGroup(group);
  const memberMap = new Map(group.members.map((m) => [m.id, m]));

  const totalSpent = groupExpenses.reduce((sum, e) => sum + e.amount, 0);
  const myBalance = me ? (balances[me.id]?.net ?? 0) : null;

  const openSettleForDebt = (debt) => {
    setSelectedDebt(debt ?? null);
    setSettleModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Group Header */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold text-white ${theme.swatch}`}
              aria-hidden="true"
            >
              {group.name.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 truncate">
                {group.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <div className="flex -space-x-1.5">
                  {group.members.map((m) => (
                    <MemberAvatar
                      key={m.id}
                      name={m.name}
                      colour={m.avatarColour}
                      size="xs"
                    />
                  ))}
                </div>
                <p className="text-xs text-slate-500">
                  {group.members.map((m) => m.name).join(', ')}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openSettleForDebt(simplifiedDebts[0])}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40 hover:text-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              <HandCoins className="h-4 w-4" aria-hidden="true" />
              <span>Settle up</span>
            </button>

            <Link
              to={`/add-expense?group=${group.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add expense</span>
            </Link>

            <button
              type="button"
              onClick={() => setConfirmDeleteGroup(true)}
              aria-label={`Delete group ${group.name}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Group KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total group spending"
          value={formatRs(totalSpent)}
          helper={`${groupExpenses.length} ${groupExpenses.length === 1 ? 'expense' : 'expenses'} recorded`}
        />
        <StatCard
          label={me ? `${me.name}'s balance` : 'Average per member'}
          value={
            myBalance !== null
              ? formatRs(myBalance, { showSign: true })
              : formatRs(
                  group.members.length > 0
                    ? totalSpent / group.members.length
                    : 0,
                )
          }
          helper={
            myBalance !== null
              ? myBalance > 0.01
                ? 'Owed to you in this group'
                : myBalance < -0.01
                  ? 'You owe in this group'
                  : 'You are settled up'
              : `Across ${group.members.length} members`
          }
          tone={
            myBalance !== null
              ? myBalance > 0.01
                ? 'positive'
                : myBalance < -0.01
                  ? 'negative'
                  : 'neutral'
              : 'neutral'
          }
        />
        <StatCard
          label="Simplified settlements"
          value={String(simplifiedDebts.length)}
          helper={
            simplifiedDebts.length === 0
              ? 'All balances are cleared'
              : `${simplifiedDebts.length} ${simplifiedDebts.length === 1 ? 'transfer' : 'transfers'} needed to settle all`
          }
          tone={simplifiedDebts.length === 0 ? 'positive' : 'accent'}
        />
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Simplified Debts */}
          <section
            aria-label="Simplified debts"
            className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70"
          >
            <h2 className="text-base font-semibold text-slate-900">
              Shortest way to settle
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Debts simplified to the fewest possible payments
            </p>

            {simplifiedDebts.length === 0 ? (
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-emerald-50/70 px-4 py-3.5 text-emerald-800">
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium">Everyone is settled up</p>
                  <p className="text-xs text-emerald-700/80">
                    No pending payments in {group.name}.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-slate-100">
                {simplifiedDebts.map((debt) => {
                  const fromM = memberMap.get(debt.from);
                  const toM = memberMap.get(debt.to);
                  if (!fromM || !toM) return null;

                  return (
                    <li
                      key={`${debt.from}-${debt.to}`}
                      className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MemberAvatar
                          name={fromM.name}
                          colour={fromM.avatarColour}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-sm text-slate-700 truncate">
                            <strong className="font-semibold text-slate-900">
                              {fromM.name}
                            </strong>{' '}
                            pays{' '}
                            <strong className="font-semibold text-slate-900">
                              {toM.name}
                            </strong>
                          </p>
                          <p className="font-mono text-xs font-semibold text-rose-600 tabular-nums">
                            {formatRs(debt.amount)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openSettleForDebt(debt)}
                        aria-label={`Settle ${formatRs(debt.amount)} from ${fromM.name} to ${toM.name}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                      >
                        <span>Settle</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Per-member net balances */}
          <section
            aria-label="Member balances"
            className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70"
          >
            <h2 className="text-base font-semibold text-slate-900">
              Member balances
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Total paid minus share, adjusted for settlements
            </p>

            <div className="mt-5 divide-y divide-slate-100">
              {group.members.map((member) => {
                const b = balances[member.id];
                const net = b?.net ?? 0;
                const paid = b?.paid ?? 0;
                const share = b?.share ?? 0;
                return (
                  <BalanceCard
                    key={member.id}
                    name={member.name}
                    avatarColour={member.avatarColour}
                    net={net}
                    isCurrentUser={me?.id === member.id}
                    subtitle={`Paid ${formatRs(paid)} · Share ${formatRs(share)}`}
                  />
                );
              })}
            </div>
          </section>

          {groupExpenses.length > 0 && (
            <CategoryChart
              expenses={groupExpenses}
              title={`${group.name} categories`}
            />
          )}
        </div>

        {/* Right Column: Expenses & Settlements History */}
        <div className="lg:col-span-7 rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Group records"
              className="inline-flex rounded-xl bg-slate-100 p-1 self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'expenses'}
                onClick={() => setActiveTab('expenses')}
                className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'expenses'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Expenses ({groupExpenses.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'settlements'}
                onClick={() => setActiveTab('settlements')}
                className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'settlements'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Settlements ({groupSettlements.length})
              </button>
            </div>
          </div>

          {activeTab === 'expenses' ? (
            <div className="mt-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="relative sm:col-span-6">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter expenses..."
                    aria-label="Filter group expenses"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="sm:col-span-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  <option value="all">All categories</option>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by member"
                  value={memberFilter}
                  onChange={(e) => setMemberFilter(e.target.value)}
                  className="sm:col-span-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  <option value="all">All members</option>
                  {group.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              {filteredExpenses.length === 0 ? (
                <div className="rounded-xl bg-slate-50 p-8 text-center">
                  <p className="text-sm font-medium text-slate-800">
                    {groupExpenses.length === 0
                      ? 'No expenses in this group yet'
                      : 'No expenses match your filters'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {groupExpenses.length === 0
                      ? 'Add your first bill to start splitting with members.'
                      : 'Try clearing the search or category filters.'}
                  </p>
                  {groupExpenses.length === 0 && (
                    <Link
                      to={`/add-expense?group=${group.id}`}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add first expense</span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredExpenses.map((expense) => (
                    <ExpenseCard
                      key={expense.id}
                      expense={expense}
                      group={group}
                      members={group.members}
                      currentUserMemberId={me?.id}
                      onDelete={setExpenseToDelete}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5">
              {groupSettlements.length === 0 ? (
                <div className="rounded-xl bg-slate-50 p-8 text-center">
                  <p className="text-sm font-medium text-slate-800">
                    No settlements recorded yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    When members pay each other back, recorded payments appear here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {groupSettlements.map((st) => {
                    const fromM = memberMap.get(st.from);
                    const toM = memberMap.get(st.to);
                    return (
                      <li
                        key={st.id}
                        className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <MemberAvatar
                            name={fromM?.name ?? '?'}
                            colour={fromM?.avatarColour ?? '#64748b'}
                            size="md"
                          />
                          <div className="min-w-0">
                            <p className="text-sm text-slate-700">
                              <strong className="font-semibold text-slate-900">
                                {fromM?.name ?? 'Member'}
                              </strong>{' '}
                              paid{' '}
                              <strong className="font-semibold text-slate-900">
                                {toM?.name ?? 'Member'}
                              </strong>
                            </p>
                            <p className="text-xs text-slate-500">
                              Settlement · {formatShortDate(st.date)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-sm font-semibold text-emerald-600 tabular-nums">
                            {formatRs(st.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSettlementToDelete(st)}
                            aria-label={`Delete settlement of ${formatRs(st.amount)}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <SettleUpModal
        isOpen={settleModalOpen}
        onClose={() => {
          setSettleModalOpen(false);
          setSelectedDebt(null);
        }}
        groupName={group.name}
        members={group.members}
        initialFrom={selectedDebt?.from}
        initialTo={selectedDebt?.to}
        initialAmount={selectedDebt?.amount}
        onConfirm={(payload) =>
          addSettlement({ groupId: group.id, ...payload })
        }
      />

      <DeleteConfirmModal
        isOpen={Boolean(expenseToDelete)}
        title="Delete expense?"
        description={
          expenseToDelete
            ? `Remove "${expenseToDelete.title}" (${formatRs(expenseToDelete.amount)})? Member balances will recalculate instantly.`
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
            ? `Undo this settlement of ${formatRs(settlementToDelete.amount)}? Balances will revert accordingly.`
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

      <DeleteConfirmModal
        isOpen={confirmDeleteGroup}
        title={`Delete "${group.name}"?`}
        description="This permanently deletes the group along with all its expenses and settlements on this device."
        confirmLabel="Delete group"
        onCancel={() => setConfirmDeleteGroup(false)}
        onConfirm={() => {
          deleteGroup(group.id);
          navigate('/groups');
        }}
      />
    </div>
  );
}
