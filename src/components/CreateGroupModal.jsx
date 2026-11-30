import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { GROUP_COLOUR_STYLES } from '../utils/format.js';

const COLOUR_KEYS = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'];

export function CreateGroupModal({
  isOpen,
  defaultMemberName,
  onClose,
  onCreate,
}) {
  const [name, setName] = useState('');
  const [colour, setColour] = useState('indigo');
  const [memberInputs, setMemberInputs] = useState([defaultMemberName, '']);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setColour('indigo');
    setMemberInputs([defaultMemberName, '']);
    setError(null);
  }, [isOpen, defaultMemberName]);

  if (!isOpen) return null;

  const handleMemberChange = (idx, val) => {
    setMemberInputs((prev) => prev.map((m, i) => (i === idx ? val : m)));
  };

  const handleAddMemberRow = () => {
    setMemberInputs((prev) => [...prev, '']);
  };

  const handleRemoveMemberRow = (idx) => {
    if (memberInputs.length <= 2) return;
    setMemberInputs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Enter a name for the group.');
      return;
    }

    const cleaned = memberInputs.map((m) => m.trim()).filter(Boolean);
    const uniqueCount = new Set(cleaned.map((m) => m.toLowerCase())).size;

    if (uniqueCount < 2) {
      setError('Add at least 2 distinct members to split expenses.');
      return;
    }

    onCreate({
      name: name.trim(),
      colour,
      memberNames: cleaned,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-group-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200/80 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="create-group-title"
              className="text-lg font-semibold text-slate-900"
            >
              Create new group
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Add roommates or friends to start tracking shared bills.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create group modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="new-group-name"
              className="block text-xs font-medium text-slate-700"
            >
              Group name
            </label>
            <input
              id="new-group-name"
              type="text"
              placeholder="e.g., Flat 4B, Hunza Road Trip"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700">
              Group colour
            </span>
            <div className="mt-2 flex items-center gap-2.5">
              {COLOUR_KEYS.map((key) => {
                const style = GROUP_COLOUR_STYLES[key];
                const selected = colour === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={`Select ${style.label} colour`}
                    aria-pressed={selected}
                    onClick={() => setColour(key)}
                    className={`h-8 w-8 rounded-full ${style.swatch} transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                      selected
                        ? 'ring-2 ring-offset-2 ring-slate-900 scale-105'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">
                Members ({memberInputs.filter((m) => m.trim()).length})
              </span>
              <button
                type="button"
                onClick={handleAddMemberRow}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add member</span>
              </button>
            </div>

            <div className="mt-2 space-y-2">
              {memberInputs.map((memberVal, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={`Member ${idx + 1} name`}
                    aria-label={`Member ${idx + 1} name`}
                    value={memberVal}
                    onChange={(e) => handleMemberChange(idx, e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  {memberInputs.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMemberRow(idx)}
                      aria-label={`Remove member ${idx + 1}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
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
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Create group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
