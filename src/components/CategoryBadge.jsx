import {
  BedDouble,
  Car,
  Home,
  MoreHorizontal,
  ShoppingBasket,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/format.js';

const CATEGORY_ICONS = {
  Rent: Home,
  Groceries: ShoppingBasket,
  Utilities: Zap,
  Internet: Wifi,
  Dining: Utensils,
  Transport: Car,
  Accommodation: BedDouble,
  Other: MoreHorizontal,
};

export function CategoryBadge({ category, showIcon = true, className = '' }) {
  const Icon = CATEGORY_ICONS[category] ?? MoreHorizontal;
  const color = CATEGORY_COLORS[category] ?? '#64748b';

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0 ${className}`}
    >
      {showIcon && (
        <Icon
          className="h-3.5 w-3.5 shrink-0"
          style={{ color }}
          aria-hidden="true"
        />
      )}
      <span>{category}</span>
    </span>
  );
}
