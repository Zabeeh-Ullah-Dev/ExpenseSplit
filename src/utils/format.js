export function formatRs(amount, options) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const hasCents = Math.abs(abs - Math.round(abs)) > 0.004;
  const decimals = options?.forceDecimals || hasCents ? 2 : 0;

  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  if (options?.showSign) {
    if (safe > 0.004) return `+Rs ${formatted}`;
    if (safe < -0.004) return `-Rs ${formatted}`;
  } else if (safe < -0.004) {
    return `-Rs ${formatted}`;
  }

  return `Rs ${formatted}`;
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonthLabel(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number);
  if (!y || !m) return yearMonth;
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

export function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCurrentYearMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export const EXPENSE_CATEGORIES = [
  'Rent',
  'Groceries',
  'Utilities',
  'Internet',
  'Dining',
  'Transport',
  'Accommodation',
  'Other',
];

export const CATEGORY_COLORS = {
  Rent: '#4f46e5',
  Groceries: '#059669',
  Utilities: '#d97706',
  Internet: '#0284c7',
  Dining: '#e11d48',
  Transport: '#7c3aed',
  Accommodation: '#0d9488',
  Other: '#64748b',
};

export const GROUP_COLOUR_STYLES = {
  indigo: {
    label: 'Indigo',
    swatch: 'bg-indigo-600',
    softBg: 'bg-indigo-50',
    text: 'text-indigo-700',
    ring: 'ring-indigo-600',
  },
  emerald: {
    label: 'Emerald',
    swatch: 'bg-emerald-600',
    softBg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-600',
  },
  amber: {
    label: 'Amber',
    swatch: 'bg-amber-500',
    softBg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-500',
  },
  rose: {
    label: 'Rose',
    swatch: 'bg-rose-600',
    softBg: 'bg-rose-50',
    text: 'text-rose-700',
    ring: 'ring-rose-600',
  },
  sky: {
    label: 'Sky',
    swatch: 'bg-sky-600',
    softBg: 'bg-sky-50',
    text: 'text-sky-700',
    ring: 'ring-sky-600',
  },
  violet: {
    label: 'Violet',
    swatch: 'bg-violet-600',
    softBg: 'bg-violet-50',
    text: 'text-violet-700',
    ring: 'ring-violet-600',
  },
};

export const AVATAR_PALETTE = [
  '#4f46e5',
  '#059669',
  '#d97706',
  '#0284c7',
  '#e11d48',
  '#7c3aed',
  '#0d9488',
  '#475569',
];

export function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
