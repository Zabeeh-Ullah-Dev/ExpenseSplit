import { Menu, Plus, Wallet, X } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useExpenses } from '../context/ExpenseContext.jsx';

export function Navbar({ mobileMenuOpen, onToggleMobileMenu }) {
  const location = useLocation();
  const { id } = useParams();
  const { groups } = useExpenses();

  let pageTitle = 'Dashboard';
  let parentTrail = null;

  if (location.pathname === '/groups') {
    pageTitle = 'Groups';
  } else if (location.pathname.startsWith('/groups/')) {
    const groupId = id ?? location.pathname.split('/')[2];
    const group = groups.find((g) => g.id === groupId);
    parentTrail = { label: 'Groups', to: '/groups' };
    pageTitle = group ? group.name : 'Group details';
  } else if (location.pathname === '/add-expense') {
    pageTitle = 'Add expense';
  } else if (location.pathname === '/activity') {
    pageTitle = 'Activity';
  }

  const hidePrimaryCta =
    location.pathname === '/add-expense' ||
    location.pathname.startsWith('/groups/');

  return (
    <header className="sticky top-0 z-30 flex h-14 lg:h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile menu + Brand OR Desktop breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={mobileMenuOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        {/* Mobile wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2 lg:hidden whitespace-nowrap shrink-0"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white"
            aria-hidden="true"
          >
            <Wallet className="h-3.5 w-3.5" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900">
            ExpenseSplit
          </span>
        </Link>

        {/* Desktop breadcrumb / title */}
        <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
          {parentTrail && (
            <>
              <Link
                to={parentTrail.to}
                className="font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                {parentTrail.label}
              </Link>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
            </>
          )}
          <span className="font-display font-semibold text-slate-900 truncate">
            {pageTitle}
          </span>
        </div>
      </div>

      {/* Right: Single primary CTA */}
      <div className="flex items-center shrink-0">
        {!hidePrimaryCta && (
          <Link
            to="/add-expense"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add expense</span>
          </Link>
        )}
      </div>
    </header>
  );
}
