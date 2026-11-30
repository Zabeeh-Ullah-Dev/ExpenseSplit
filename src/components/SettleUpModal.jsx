import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { formatRs, getTodayISO } from '../utils/format.js';
import { round2 } from '../utils/split.js';
import { MemberAvatar } from './MemberAvatar.jsx';

export function SettleUpModal({
  isOpen,
  onClose,
  groupName,
  members,
  initialFrom,
  initialTo,
  initialAmount,
  onConfirm,
}) {
  const [fromId, setFromId] = useState(initialFrom ?? members[0]?.id ?? '');
  const [toId, setToId] = useState(initialTo ?? members[1]?.id ?? '');
  const [amountInput, setAmountInput] = useState(
    initialAmount ? String(round2(initialAmount)) : '',
  );
  const [date, setDate] = useState(getTodayISO());
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setFromId(initialFrom ?? members[0]?.id ?? '');
    setToId(initialTo ?? members[1]?.id ?? members[0]?.id ?? '');
    setAmountInput(initialAmount ? String(round2(initialAmount)) : '');
    setDate(getTodayISO());
    setError(null);
  }, [isOpen, initialFrom, initialTo, initialAmount, members]);

  if (!isOpen) return null;

  const fromMember = members.find((m) => m.id === fromId);
  const toMember = members.find((m) => m.id === toId);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    const parsed = round2(parseFloat(amountInput));
    if (!fromId || !toId) {
      setError('Select both who paid and who received the payment.');
      return;
    }
    if (fromId === toId) {
      setError('Payer and recipient must be different members.');
      return;
    }
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter a payment amount greater than Rs 0.');
      return;
    }

    onConfirm({
      from: fromId,
      to: toId,
      amount: parsed,
      date: date || getTodayISO(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settle-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200/80">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="settle-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              Record a settlement
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{groupName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settle up modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {fromMember && toMember && (
          <div className="mt-5 flex items-center justify-center gap-4 rounded-xl bg-slate-50 py-4 px-4">
            <div className="flex flex-col items-center gap-1 min-w-0">
              <MemberAvatar
                name={fromMember.name}
                colour={fromMember.avatarColour}
                size="md"
              />
              <span className="text-xs font-medium text-slate-700 truncate max-w-24">
                {fromMember.name}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <ArrowRight
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
              <span className="mt-1 font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                {parseFloat(amountInput) > 0
                  ? formatRs(parseFloat(amountInput))
                  : 'Rs 0'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 min-w-0">
              <MemberAvatar
                name={toMember.name}
                colour={toMember.avatarColour}
                size="md"
              />
              <span className="text-xs font-medium text-slate-700 truncate max-w-24">
                {toMember.name}
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="settle-from"
                className="block text-xs font-medium text-slate-700"
              >
                Paid by
              </label>
              <select
                id="settle-from"
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
                htmlFor="settle-to"
                className="block text-xs font-medium text-slate-700"
              >
                Paid to
              </label>
              <select
                id="settle-to"
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="settle-amount"
                className="block text-xs font-medium text-slate-700"
              >
                Amount (Rs)
              </label>
              <input
                id="settle-amount"
                type="number"
                min="1"
                step="0.01"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm font-medium text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="settle-date"
                className="block text-xs font-medium text-slate-700"
              >
                Date
              </label>
              <input
                id="settle-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              Record payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
