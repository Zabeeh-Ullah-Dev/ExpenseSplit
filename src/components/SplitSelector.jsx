import { MemberAvatar } from './MemberAvatar.jsx';

const SPLIT_OPTIONS = [
  { value: 'equal', label: 'Equal', hint: 'Split evenly among selected members' },
  { value: 'percentage', label: 'Percentage', hint: 'Assign shares totaling 100%' },
  { value: 'custom', label: 'Custom', hint: 'Enter exact Rs amounts' },
];

export function SplitSelector({
  splitType,
  onSplitTypeChange,
  members,
  selectedMemberIds,
  onToggleEqualMember,
  percentages,
  onPercentageChange,
  customAmounts,
  onCustomAmountChange,
  onDistributeEvenly,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900">
          How should this be split?
        </span>
        {splitType !== 'equal' && (
          <button
            type="button"
            onClick={onDistributeEvenly}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap"
          >
            Distribute evenly
          </button>
        )}
      </div>

      {/* Segmented control */}
      <div
        role="group"
        aria-label="Split method"
        className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
      >
        {SPLIT_OPTIONS.map((opt) => {
          const active = splitType === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onSplitTypeChange(opt.value)}
              className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-slate-500">
        {SPLIT_OPTIONS.find((o) => o.value === splitType)?.hint}
      </p>

      {/* Member inputs based on splitType */}
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/50 px-4">
        {members.map((member) => {
          if (splitType === 'equal') {
            const checked = selectedMemberIds.includes(member.id);
            return (
              <label
                key={member.id}
                className="flex items-center justify-between gap-3 py-3 cursor-pointer"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleEqualMember(member.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <MemberAvatar
                    name={member.name}
                    colour={member.avatarColour}
                    size="sm"
                  />
                  <span className="text-sm font-medium text-slate-800 truncate">
                    {member.name}
                  </span>
                </span>
                <span className="text-xs text-slate-500 shrink-0">
                  {checked ? 'Included' : 'Excluded'}
                </span>
              </label>
            );
          }

          if (splitType === 'percentage') {
            const val = percentages[member.id] ?? '';
            return (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <label
                  htmlFor={`pct-${member.id}`}
                  className="flex items-center gap-3 min-w-0 flex-1"
                >
                  <MemberAvatar
                    name={member.name}
                    colour={member.avatarColour}
                    size="sm"
                  />
                  <span className="text-sm font-medium text-slate-800 truncate">
                    {member.name}
                  </span>
                </label>
                <div className="relative w-28 shrink-0">
                  <input
                    id={`pct-${member.id}`}
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    inputMode="decimal"
                    value={val}
                    onChange={(e) =>
                      onPercentageChange(member.id, e.target.value)
                    }
                    aria-label={`${member.name} percentage`}
                    className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-7 text-right font-mono text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <span
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                    aria-hidden="true"
                  >
                    %
                  </span>
                </div>
              </div>
            );
          }

          const customVal = customAmounts[member.id] ?? '';
          return (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <label
                htmlFor={`custom-${member.id}`}
                className="flex items-center gap-3 min-w-0 flex-1"
              >
                <MemberAvatar
                  name={member.name}
                  colour={member.avatarColour}
                  size="sm"
                />
                <span className="text-sm font-medium text-slate-800 truncate">
                  {member.name}
                </span>
              </label>
              <div className="relative w-32 shrink-0">
                <span
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                  aria-hidden="true"
                >
                  Rs
                </span>
                <input
                  id={`custom-${member.id}`}
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={customVal}
                  placeholder="0"
                  onChange={(e) =>
                    onCustomAmountChange(member.id, e.target.value)
                  }
                  aria-label={`${member.name} custom amount in Rs`}
                  className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-right font-mono text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
