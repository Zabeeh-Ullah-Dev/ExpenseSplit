import { getInitials } from '../utils/format.js';

const SIZE_CLASSES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
};

export function MemberAvatar({ name, colour, size = 'md', className = '' }) {
  return (
    <span
      title={name}
      aria-label={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white select-none ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md} ${className}`}
      style={{ backgroundColor: colour }}
    >
      {getInitials(name)}
    </span>
  );
}
