import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BalanceCard } from '../components/BalanceCard.jsx';
import { CategoryChart } from '../components/CategoryChart.jsx';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal.jsx';
import { ExpenseCard } from '../components/ExpenseCard.jsx';
import { GroupCard } from '../components/GroupCard.jsx';
import { MonthlyChart } from '../components/MonthlyChart.jsx';
import { SettleUpModal } from '../components/SettleUpModal.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { useExpenses } from '../context/ExpenseContext.jsx';
import { formatRs, getCurrentYearMonth } from '../utils/format.js';

export function DashboardPage() {
  const {
    groups,
    expenses,
    currentUserName,
    userSummary,
    getGroupBalances,
    getGroupSimplifiedDebts,
    getCurrentUserMemberInGroup,
    addSettlement,
    deleteExpense,
  } = useExpenses();

  const [settleTarget, setSettleTarget] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);

  const currentYM = getCurrentYearMonth();

  const thisMonthStats = useMemo(() => {
    const monthExpenses = expenses.filter((e) => e.date.startsWith(currentYM));
    const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    return { total, count: monthExpenses.length };
  }, [expenses, currentYM]);

  const recentExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }, [expenses]);

  const groupMap = useMemo(
    () => new Map(groups.map((g) => [g.id, g])),
    [groups],
  );

  const owedToYouPeople = userSummary.perPerson.filter((p) => p.net > 0.01);
  const youOwePeople = userSummary.perPerson.filter((p) => p.net < -0.01);

  const activeSettleGroup = settleTarget
    ? groupMap.get(settleTarget.groupId)
    : undefined;

  return (
    <div className="space-y-8">
      {/* Page intro */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {currentUserName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track shared spending, see who owes whom, and settle balances across{' '}
            {groups.length} {groups.length === 1 ? 'group' : 'groups'}.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <section aria-label="Summary statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Spent this month"
            value={formatRs(thisMonthStats.total)}
            helper={`${thisMonthStats.count} shared ${thisMonthStats.count === 1 ? 'expense' : 'expenses'} logged`}
            tone="neutral"
          />
          <StatCard
            label="You are owed"
            value={formatRs(userSummary.totalOwedToYou)}
            helper={
              owedToYouPeople.length > 0
                ? `From ${owedToYouPeople.length} ${owedToYouPeople.length === 1 ? 'person' : 'people'}`
                : 'No incoming balances'
            }
            tone={userSummary.totalOwedToYou > 0 ? 'positive' : 'neutral'}
          />
          <StatCard
            label="You owe"
            value={formatRs(userSummary.totalYouOwe)}
            helper={
              youOwePeople.length > 0
                ? `To ${youOwePeople.length} ${youOwePeople.length === 1 ? 'person' : 'people'}`
                : 'You do not owe anyone'
            }
            tone={userSummary.totalYouOwe > 0 ? 'negative' : 'neutral'}
          />
          <StatCard
            label="Your net balance"
            value={formatRs(userSummary.netBalance, { showSign: true })}
            helper={
              userSummary.netBalance > 0.01
                ? 'Overall owed to you'
                : userSummary.netBalance < -0.01
                  ? 'Overall you owe'
                  : 'All settled up'
            }
            tone={
              userSummary.netBalance > 0.01
                ? 'positive'
                : userSummary.netBalance < -0.01
                  ? 'negative'
                  : 'neutral'
            }
          />
        </div>
      </section>

      {/* Charts Row */}
      <section
        aria-label="Spending analytics"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-7">
          <MonthlyChart expenses={expenses} />
        </div>
        <div className="lg:col-span-5">
          <CategoryChart expenses={expenses} />
        </div>
      </section>

      {/* Balances & Recent Expenses */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Per-person balances */}
        <div className="lg:col-span-5 rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Your balances
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Simplified across all groups
              </p>
            </div>
            <Link
              to="/groups"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
            >
              <span>All groups</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {userSummary.perPerson.length === 0 ? (
            <div className="mt-6 rounded-xl bg-slate-50 p-6 text-center">
              <p className="text-sm font-medium text-slate-800">
                All settled up
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Nobody owes you and you owe nobody right now.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {userSummary.perPerson.map((person) => {
                const primaryBreak = person.groupBreakdown[0];
                const subtitle = person.groupBreakdown
                  .map(
                    (b) => `${b.groupName} (${formatRs(Math.abs(b.amount))})`,
                  )
                  .join(' · ');

                return (
                  <BalanceCard
                    key={person.personName}
                    name={person.personName}
                    avatarColour={person.avatarColour}
                    net={person.net}
                    subtitle={subtitle}
                    positiveLabel="Owes you"
                    negativeLabel="You owe"
                    settleLabel="Settle"
                    onSettle={
                      primaryBreak
                        ? () =>
                            setSettleTarget({
                              groupId: primaryBreak.groupId,
                              from: primaryBreak.fromMemberId,
                              to: primaryBreak.toMemberId,
                              amount: Math.abs(primaryBreak.amount),
                            })
                        : undefined
                    }
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Expenses */}
        <div className="lg:col-span-7 rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent expenses
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Latest shared bills across your groups
              </p>
            </div>
            <Link
              to="/activity"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="mt-6 rounded-xl bg-slate-50 p-6 text-center">
              <p className="text-sm font-medium text-slate-800">
                No expenses recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add your first shared expense to start tracking splits.
              </p>
              <Link
                to="/add-expense"
                className="mt-4 inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 transition-colors"
              >
                Add expense
              </Link>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {recentExpenses.map((expense) => {
                const group = groupMap.get(expense.groupId);
                const me = group ? getCurrentUserMemberInGroup(group) : undefined;
                return (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    group={group}
                    members={group?.members ?? []}
                    currentUserMemberId={me?.id}
                    showGroupName
                    onDelete={setExpenseToDelete}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Active Groups Preview */}
      {groups.length > 0 && (
        <section aria-label="Your groups">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Your groups
            </h2>
            <Link
              to="/groups"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              <span>Manage groups</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {groups.map((group) => {
              const gExpenses = expenses.filter((e) => e.groupId === group.id);
              const totalSpent = gExpenses.reduce((s, e) => s + e.amount, 0);
              const balances = getGroupBalances(group.id);
              const debts = getGroupSimplifiedDebts(group.id);
              const me = getCurrentUserMemberInGroup(group);
              const userNet = me ? (balances[me.id]?.net ?? 0) : null;

              return (
                <GroupCard
                  key={group.id}
                  group={group}
                  totalSpent={totalSpent}
                  expenseCount={gExpenses.length}
                  userNetBalance={userNet}
                  pendingSettlementsCount={debts.length}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Modals */}
      {activeSettleGroup && settleTarget && (
        <SettleUpModal
          isOpen
          onClose={() => setSettleTarget(null)}
          groupName={activeSettleGroup.name}
          members={activeSettleGroup.members}
          initialFrom={settleTarget.from}
          initialTo={settleTarget.to}
          initialAmount={settleTarget.amount}
          onConfirm={(payload) =>
            addSettlement({ groupId: activeSettleGroup.id, ...payload })
          }
        />
      )}

      <DeleteConfirmModal
        isOpen={Boolean(expenseToDelete)}
        title="Delete expense?"
        description={
          expenseToDelete
            ? `Remove "${expenseToDelete.title}" (${formatRs(expenseToDelete.amount)})? Group balances will recalculate immediately.`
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
    </div>
  );
}
