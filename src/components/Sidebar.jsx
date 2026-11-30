import {
  Activity,
  LayoutDashboard,
  PlusCircle,
  Users,
  Wallet,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useExpenses } from '../context/ExpenseContext.jsx';
import { GROUP_COLOUR_STYLES } from '../utils/format.js';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/groups', label: 'Groups', icon: Users, end: false },
  { to: '/add-expense', label: 'Add expense', icon: PlusCircle, end: true },
  { to: '/activity', label: 'Activity', icon: Activity, end: true },
];

export function Sidebar({ onNavigate }) {
  const { groups, currentUserName, allMemberNames, setCurrentUserName } =
    useExpenses();

  return (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2.5 px-6 border-b border-slate-100 shrink-0">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white"
          aria-hidden="true"
        >
          <Wallet className="h-4 w-4" />
        </span>
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
          ExpenseSplit
        </span>
      </div>

      {/* Primary navigation */}
      <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-5">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Quick Groups List */}
        {groups.length > 0 && (
          <div className="mt-8">
            <p className="px-3 text-xs font-medium text-slate-400">
              Your groups
            </p>
            <ul className="mt-2 space-y-0.5">
              {groups.map((group) => {
                const theme =
                  GROUP_COLOUR_STYLES[group.colour] ??
                  GROUP_COLOUR_STYLES.indigo;
                return (
                  <li key={group.id}>
                    <NavLink
                      to={`/groups/${group.id}`}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        `flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                          isActive
                            ? 'bg-slate-100 font-medium text-slate-900'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`h-2.5 w-2.5 rounded-sm shrink-0 ${theme.swatch}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{group.name}</span>
                      </span>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">
                        {group.members.length}
                      </span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>

      {/* Active member perspective */}
      <div className="border-t border-slate-100 p-4 shrink-0">
        <label
          htmlFor="active-user-select"
          className="block text-xs font-medium text-slate-500"
        >
          Viewing balances as
        </label>
        <select
          id="active-user-select"
          value={currentUserName}
          onChange={(e) => setCurrentUserName(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {allMemberNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
