import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { CompanionState } from '../types';
import { STAMP_DEFINITIONS } from '../data/companionData';

interface StampsViewProps {
  state: CompanionState;
  onAddErrand: (text: string) => void;
  onToggleErrand: (id: string) => void;
  onDeleteErrand: (id: string) => void;
  onUpdateName: (name: string) => void;
  onToggleSound: (enabled: boolean) => void;
  onResetAll: () => void;
}

type ErrandFilter = 'all' | 'open' | 'done';

export function StampsView({
  state,
  onAddErrand,
  onToggleErrand,
  onDeleteErrand,
  onUpdateName,
  onToggleSound,
  onResetAll,
}: StampsViewProps) {
  const [newErrand, setNewErrand] = useState('');
  const [filter, setFilter] = useState<ErrandFilter>('all');
  const [nameDraft, setNameDraft] = useState(state.buddyName);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newErrand.trim()) return;
    onAddErrand(newErrand);
    setNewErrand('');
  };

  const handleNameSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    onUpdateName(nameDraft);
  };

  const filteredErrands = state.errands.filter((item) => {
    if (filter === 'open') return !item.done;
    if (filter === 'done') return item.done;
    return true;
  });

  const completedCards = Math.floor(state.punchCount / 10);
  const currentCardFilled = state.punchCount % 10;
  const displaySlotsFilled =
    state.punchCount > 0 && currentCardFilled === 0 ? 10 : currentCardFilled;

  const unlockedCount = Object.keys(state.unlockedStamps).length;

  return (
    <div className="flex flex-col gap-8">
      <div className="border-b border-[#e5dfd9] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f1b1a]">
          Punch Card & Errands
        </h1>
        <p className="mt-1.5 text-[15px] text-[#675e5b]">
          Finish focus shifts and check off counter tasks to fill {state.buddyName}’s red ink card.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Full Errand Clipboard */}
        <section className="lg:col-span-6 rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 className="font-display text-lg font-semibold text-[#1f1b1a]">
              Counter Errands
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#efece7] self-start">
              {(['all', 'open', 'done'] as ErrandFilter[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setFilter(opt)}
                  className={`min-h-[34px] px-3 text-xs font-medium rounded-md capitalize transition cursor-pointer whitespace-nowrap ${
                    filter === opt
                      ? 'bg-[#ffffff] text-[#1f1b1a] shadow-sm'
                      : 'text-[#675e5b] hover:text-[#1f1b1a]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAdd} className="flex gap-2 mb-5">
            <input
              type="text"
              value={newErrand}
              onChange={(e) => setNewErrand(e.target.value)}
              placeholder="Add an errand to stamp..."
              aria-label="Add an errand"
              className="min-h-[44px] flex-1 rounded-xl border border-[#e5dfd9] bg-[#f7f5f2] px-3.5 text-sm text-[#1f1b1a] placeholder:text-[#867c78] focus:border-[#c82834] focus:bg-[#ffffff] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#1f1b1a] px-4 text-sm font-medium text-white hover:bg-[#332c2a] transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          {filteredErrands.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#675e5b]">
              No errands in this view.
            </p>
          ) : (
            <ul className="divide-y divide-[#efeae4]">
              {filteredErrands.map((item) => (
                <li key={item.id} className="flex items-center gap-2 py-2">
                  <button
                    type="button"
                    onClick={() => onToggleErrand(item.id)}
                    className="flex-1 min-h-[44px] flex items-center gap-3 text-left cursor-pointer group"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        item.done
                          ? 'bg-[#c82834] border-[#c82834] text-white'
                          : 'border-[#c9c0b8] bg-white group-hover:border-[#c82834]'
                      }`}
                    >
                      {item.done && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span
                      className={`text-sm ${
                        item.done ? 'line-through text-[#867c78]' : 'text-[#1f1b1a]'
                      }`}
                    >
                      {item.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteErrand(item.id)}
                    aria-label={`Delete ${item.text}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#867c78] hover:text-[#c82834] hover:bg-[#fcf0f2] transition cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Right: Punch Card + Stamp Book + Settings */}
        <section className="lg:col-span-6 flex flex-col gap-6">
          {/* 10-slot loyalty punch card */}
          <div className="rounded-2xl border border-[#e5dfd9] bg-[#fbf8f1] p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1f1b1a]">
                  Shift Punch Card
                </h2>
                <p className="text-xs text-[#675e5b] mt-0.5 tabular-nums">
                  {state.punchCount} total stamps · {completedCards} full cards
                </p>
              </div>
              <span className="font-mono text-xs text-[#c82834] font-medium tabular-nums">
                {displaySlotsFilled}/10
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {Array.from({ length: 10 }, (_, idx) => {
                const stamped = idx < displaySlotsFilled;
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-xl border flex flex-col items-center justify-center transition ${
                      stamped
                        ? 'border-[#c82834]/50 bg-[#fcf0f2]'
                        : 'border-dashed border-[#d4cabf] bg-[#ffffff]/60'
                    }`}
                  >
                    {stamped ? (
                      <span className="animate-stamp-press flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#c82834] font-mono text-[10px] font-bold text-[#c82834]">
                        OK
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-[#a1958b] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Unlockable Stamp Album */}
          <div className="rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-5 sm:p-6">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-[#1f1b1a]">
                Stamp Album
              </h2>
              <span className="text-xs text-[#675e5b] tabular-nums">
                {unlockedCount}/{STAMP_DEFINITIONS.length} collected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STAMP_DEFINITIONS.map((stamp) => {
                const unlockedAt = state.unlockedStamps[stamp.id];
                const isUnlocked = Boolean(unlockedAt);
                return (
                  <div
                    key={stamp.id}
                    className={`rounded-xl border p-3.5 flex items-start gap-3 ${
                      isUnlocked
                        ? 'border-[#e5dfd9] bg-[#fcfaf8]'
                        : 'border-[#efeae4] bg-[#f7f5f2]/60'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[10px] font-semibold ${
                        isUnlocked
                          ? 'border-[#c82834] text-[#c82834] bg-[#fcf0f2] -rotate-6'
                          : 'border-[#d3c8be] text-[#9b9088] border-dashed'
                      }`}
                    >
                      {stamp.code}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          isUnlocked ? 'text-[#1f1b1a]' : 'text-[#675e5b]'
                        }`}
                      >
                        {stamp.title}
                      </p>
                      <p className="text-xs text-[#675e5b] mt-0.5">
                        {isUnlocked
                          ? `Earned ${new Date(unlockedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}`
                          : stamp.requirement}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Buddy Settings */}
          <div className="rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-5 sm:p-6 flex flex-col gap-5">
            <h2 className="font-display text-lg font-semibold text-[#1f1b1a]">
              Name Badge & Preferences
            </h2>

            <form onSubmit={handleNameSave} className="flex gap-2">
              <input
                type="text"
                maxLength={24}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                aria-label="Plushie name"
                className="min-h-[44px] flex-1 rounded-xl border border-[#e5dfd9] bg-[#f7f5f2] px-3.5 text-sm text-[#1f1b1a] focus:border-[#c82834] focus:bg-[#ffffff] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#1f1b1a] px-4 text-sm font-medium text-white hover:bg-[#332c2a] transition cursor-pointer whitespace-nowrap"
              >
                Save Name
              </button>
            </form>

            <div className="flex items-center justify-between gap-4 border-t border-[#efeae4] pt-4">
              <div>
                <p className="text-sm font-medium text-[#1f1b1a]">Tap sound effects</p>
                <p className="text-xs text-[#675e5b]">Soft chimes when patting or stamping</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleSound(!state.soundEnabled)}
                className={`min-h-[40px] rounded-xl border px-4 text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                  state.soundEnabled
                    ? 'border-[#1f1b1a] bg-[#1f1b1a] text-white'
                    : 'border-[#e5dfd9] bg-[#ffffff] text-[#675e5b]'
                }`}
              >
                {state.soundEnabled ? 'Sound On' : 'Muted'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[#efeae4] pt-4">
              <div>
                <p className="text-sm font-medium text-[#1f1b1a]">Reset desk data</p>
                <p className="text-xs text-[#675e5b]">Clears stamps, shifts, and errands stored on this device</p>
              </div>
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setNameDraft('Kaai Yuki');
                      setConfirmReset(false);
                    }}
                    className="min-h-[40px] rounded-xl bg-[#c82834] px-3.5 text-xs font-medium text-white hover:bg-[#ad202b] cursor-pointer whitespace-nowrap"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[40px] rounded-xl border border-[#e5dfd9] px-3.5 text-xs font-medium text-[#675e5b] hover:text-[#1f1b1a] cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[40px] rounded-xl border border-[#e5dfd9] px-4 text-xs font-medium text-[#675e5b] hover:text-[#c82834] hover:border-[#c82834]/40 transition cursor-pointer whitespace-nowrap"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
