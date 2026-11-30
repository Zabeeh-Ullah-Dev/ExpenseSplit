import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExpenses } from '../context/ExpenseContext.jsx';
import { EXPENSE_CATEGORIES, getTodayISO } from '../utils/format.js';
import {
  calculateCustomSplit,
  calculateEqualSplit,
  calculatePercentageSplit,
  round2,
} from '../utils/split.js';
import { SplitPreview } from './SplitPreview.jsx';
import { SplitSelector } from './SplitSelector.jsx';

export function AddExpenseForm({ initialGroupId }) {
  const navigate = useNavigate();
  const { groups, addExpense, getCurrentUserMemberInGroup } = useExpenses();

  const defaultGroup =
    groups.find((g) => g.id === initialGroupId) ?? groups[0];

  const [groupId, setGroupId] = useState(defaultGroup?.id ?? '');
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [splitType, setSplitType] = useState('equal');
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [percentages, setPercentages] = useState({});
  const [customAmounts, setCustomAmounts] = useState({});
  const [formError, setFormError] = useState(null);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === groupId),
    [groups, groupId],
  );

  useEffect(() => {
    if (!activeGroup) return;
    const members = activeGroup.members;
    const me = getCurrentUserMemberInGroup(activeGroup);
    setPaidBy(me?.id ?? members[0]?.id ?? '');
    setSelectedMemberIds(members.map((m) => m.id));

    const equalPct = members.length > 0 ? round2(100 / members.length) : 0;
    const nextPct = {};
    const nextCustom = {};
    let runningPct = 0;

    members.forEach((m, idx) => {
      const pctVal =
        idx === members.length - 1 ? round2(100 - runningPct) : equalPct;
      runningPct = round2(runningPct + pctVal);
      nextPct[m.id] = String(pctVal);
      nextCustom[m.id] = '';
    });

    setPercentages(nextPct);
    setCustomAmounts(nextCustom);
    setFormError(null);
  }, [activeGroup?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const numericAmount = useMemo(() => {
    const parsed = parseFloat(amountInput);
    return Number.isFinite(parsed) && parsed > 0 ? round2(parsed) : 0;
  }, [amountInput]);

  const members = activeGroup?.members ?? [];

  const splitComputation = useMemo(() => {
    if (members.length === 0) {
      return {
        valid: false,
        splits: [],
        error: 'Group has no members.',
      };
    }

    if (splitType === 'equal') {
      if (selectedMemberIds.length === 0) {
        return {
          valid: false,
          splits: [],
          error: 'Select at least one member to split with.',
        };
      }
      return {
        valid: numericAmount > 0,
        splits: calculateEqualSplit(numericAmount, selectedMemberIds),
        error: numericAmount <= 0 ? 'Enter an amount greater than 0.' : undefined,
      };
    }

    if (splitType === 'percentage') {
      const entries = members.map((m) => ({
        memberId: m.id,
        percent: parseFloat(percentages[m.id] || '0') || 0,
      }));
      return calculatePercentageSplit(numericAmount, entries);
    }

    const entries = members.map((m) => ({
      memberId: m.id,
      amount: parseFloat(customAmounts[m.id] || '0') || 0,
    }));
    return calculateCustomSplit(numericAmount, entries);
  }, [
    members,
    splitType,
    selectedMemberIds,
    numericAmount,
    percentages,
    customAmounts,
  ]);

  const handleToggleEqualMember = (memberId) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  };

  const handleDistributeEvenly = () => {
    if (members.length === 0) return;
    if (splitType === 'percentage') {
      const equalSplits = calculateEqualSplit(
        100,
        members.map((m) => m.id),
      );
      const next = {};
      equalSplits.forEach((s) => {
        next[s.memberId] = String(s.amount);
      });
      setPercentages(next);
    } else if (splitType === 'custom') {
      const equalSplits = calculateEqualSplit(
        numericAmount,
        members.map((m) => m.id),
      );
      const next = {};
      equalSplits.forEach((s) => {
        next[s.memberId] = numericAmount > 0 ? String(s.amount) : '';
      });
      setCustomAmounts(next);
    }
  };

  const handleSplitTypeChange = (nextType) => {
    setSplitType(nextType);
    setFormError(null);
    if (nextType === 'custom' && numericAmount > 0) {
      const hasAnyCustom = Object.values(customAmounts).some(
        (v) => parseFloat(v) > 0,
      );
      if (!hasAnyCustom) {
        const equalSplits = calculateEqualSplit(
          numericAmount,
          members.map((m) => m.id),
        );
        const next = {};
        equalSplits.forEach((s) => {
          next[s.memberId] = String(s.amount);
        });
        setCustomAmounts(next);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError(null);

    if (!activeGroup) {
      setFormError('Please create or select a group first.');
      return;
    }
    if (!title.trim()) {
      setFormError('Please enter a title for the expense.');
      return;
    }
    if (numericAmount <= 0) {
      setFormError('Please enter a valid amount greater than Rs 0.');
      return;
    }
    if (!paidBy) {
      setFormError('Please choose who paid for this expense.');
      return;
    }
    if (!splitComputation.valid) {
      setFormError(
        splitComputation.error ?? 'Split shares must match the total amount.',
      );
      return;
    }

    addExpense({
      groupId: activeGroup.id,
      title: title.trim(),
      amount: numericAmount,
      paidBy,
      category,
      date: date || getTodayISO(),
      note: note.trim() || undefined,
      splitType,
      splits: splitComputation.splits,
    });

    navigate(`/groups/${activeGroup.id}`);
  };

  if (groups.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm border border-slate-200/70">
        <h2 className="text-lg font-semibold text-slate-900">
          Create a group first
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          You need at least one group with members before logging an expense.
        </p>
        <button
          type="button"
          onClick={() => navigate('/groups')}
          className="mt-5 inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          Go to Groups
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left: Expense details & split controls */}
      <div className="lg:col-span-7 rounded-2xl bg-white p-6 shadow-sm border border-slate-200/70 space-y-6">
        {formError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="expense-group"
              className="block text-xs font-medium text-slate-700"
            >
              Group
            </label>
            <select
              id="expense-group"
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.members.length} members)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="expense-category"
              className="block text-xs font-medium text-slate-700"
            >
              Category
            </label>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-7">
            <label
              htmlFor="expense-title"
              className="block text-xs font-medium text-slate-700"
            >
              Description
            </label>
            <input
              id="expense-title"
              type="text"
              required
              placeholder="e.g., Monthly groceries, Electricity bill"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="expense-amount"
              className="block text-xs font-medium text-slate-700"
            >
              Amount (Rs)
            </label>
            <div className="relative mt-1.5">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400"
                aria-hidden="true"
              >
                Rs
              </span>
              <input
                id="expense-amount"
                type="number"
                required
                min="1"
                step="0.01"
                inputMode="decimal"
                placeholder="0"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 font-mono text-sm font-medium text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="expense-payer"
              className="block text-xs font-medium text-slate-700"
            >
              Paid by
            </label>
            <select
              id="expense-payer"
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="expense-date"
              className="block text-xs font-medium text-slate-700"
            >
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="expense-note"
            className="block text-xs font-medium text-slate-700"
          >
            Note (optional)
          </label>
          <input
            id="expense-note"
            type="text"
            placeholder="Receipt detail, split context, or transfer reference"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="pt-2 border-t border-slate-100">
          <SplitSelector
            splitType={splitType}
            onSplitTypeChange={handleSplitTypeChange}
            members={members}
            selectedMemberIds={selectedMemberIds}
            onToggleEqualMember={handleToggleEqualMember}
            percentages={percentages}
            onPercentageChange={(id, val) =>
              setPercentages((prev) => ({ ...prev, [id]: val }))
            }
            customAmounts={customAmounts}
            onCustomAmountChange={(id, val) =>
              setCustomAmounts((prev) => ({ ...prev, [id]: val }))
            }
            onDistributeEvenly={handleDistributeEvenly}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Save expense
          </button>
        </div>
      </div>

      {/* Right: Live Split Preview */}
      <div className="lg:col-span-5 lg:sticky lg:top-24">
        <SplitPreview
          amount={numericAmount}
          paidById={paidBy}
          members={members}
          splits={splitComputation.splits}
          isValid={splitComputation.valid}
          validationMessage={splitComputation.error}
        />
      </div>
    </form>
  );
}
