import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CreateGroupModal } from '../components/CreateGroupModal.jsx';
import { GroupCard } from '../components/GroupCard.jsx';
import { useExpenses } from '../context/ExpenseContext.jsx';

export function GroupsPage() {
  const navigate = useNavigate();
  const {
    groups,
    expenses,
    currentUserName,
    addGroup,
    getGroupBalances,
    getGroupSimplifiedDebts,
    getCurrentUserMemberInGroup,
  } = useExpenses();

  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.members.some((m) => m.name.toLowerCase().includes(q)),
    );
  }, [groups, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Groups
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize roommates, trips, and shared budgets with instant debt simplification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Create group</span>
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search groups or members..."
          aria-label="Search groups or members"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {/* Groups Grid */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm border border-slate-200/70">
          <h2 className="text-base font-semibold text-slate-900">
            {groups.length === 0 ? 'No groups yet' : 'No matching groups'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {groups.length === 0
              ? 'Create your first group to start splitting rent, groceries, or trip expenses.'
              : `No groups matched "${query}". Try a different search term.`}
          </p>
          {groups.length === 0 ? (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create first group</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredGroups.map((group) => {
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
      )}

      <CreateGroupModal
        isOpen={createOpen}
        defaultMemberName={currentUserName}
        onClose={() => setCreateOpen(false)}
        onCreate={(payload) => {
          const created = addGroup(payload);
          navigate(`/groups/${created.id}`);
        }}
      />
    </div>
  );
}
