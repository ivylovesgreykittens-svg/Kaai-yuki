import React, { useState } from 'react';
import {
  Camera,
  Check,
  Coffee,
  Croissant,
  CupSoda,
  Footprints,
  Moon,
  Plus,
  Timer,
} from 'lucide-react';
import {
  AppView,
  BedPhase,
  CareTreat,
  CompanionState,
  PlushActivity,
  PlushAnimation,
  PlushMood,
  PlushZone,
} from '../types';
import { CARE_TREATS } from '../data/companionData';
import { FloatingPop, PlushStage } from './PlushStage';

interface DeskViewProps {
  state: CompanionState;
  speechLine: string;
  animation: PlushAnimation;
  animationKey: number;
  activity: PlushActivity;
  bedPhase: BedPhase;
  mood: PlushMood;
  urgentNeed: 'food' | 'drink' | null;
  posX: number;
  facing: 1 | -1;
  walkDurationMs: number;
  autoWander: boolean;
  blushActive: boolean;
  consumeProgress: number;
  carryingEmpty: 'milk' | 'matcha' | null;
  binOpen: boolean;
  binDropItem: 'milk' | 'matcha' | null;
  pops: FloatingPop[];
  onZoneTap: (zone: PlushZone, xPercent?: number, yPercent?: number) => void;
  onFloorClick: (targetXPercent: number) => void;
  onStartActivity: (next: PlushActivity) => void;
  onToggleAutoWander: () => void;
  onGiveTreat: (treat: CareTreat) => void;
  onAddErrand: (text: string) => void;
  onToggleErrand: (id: string) => void;
  onNavigate: (view: AppView) => void;
  activeShiftLabel: string | null;
}

const TREAT_ICONS: Record<CareTreat['id'], React.ReactNode> = {
  strawberry_milk: <CupSoda className="h-4 w-4 text-[#c82834]" />,
  matcha: <Coffee className="h-4 w-4 text-[#1f1b1a]" />,
  melon_bread: <Croissant className="h-4 w-4 text-[#a8790f]" />,
  nap: <Moon className="h-4 w-4 text-[#675e5b]" />,
};

function getMoodLabel(mood: number): string {
  if (mood >= 85) return 'Quietly pleased';
  if (mood >= 65) return 'Content';
  if (mood >= 40) return 'Steady';
  return 'Needs tea';
}

export function DeskView({
  state,
  speechLine,
  animation,
  animationKey,
  activity,
  bedPhase,
  mood,
  urgentNeed,
  posX,
  facing,
  walkDurationMs,
  autoWander,
  blushActive,
  consumeProgress,
  carryingEmpty,
  binOpen,
  binDropItem,
  pops,
  onZoneTap,
  onFloorClick,
  onStartActivity,
  onToggleAutoWander,
  onGiveTreat,
  onAddErrand,
  onToggleErrand,
  onNavigate,
  activeShiftLabel,
}: DeskViewProps) {
  const [newErrand, setNewErrand] = useState('');

  const handleSubmitErrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newErrand.trim()) return;
    onAddErrand(newErrand);
    setNewErrand('');
  };

  const hungerNote =
    state.stats.treat <= 18
      ? 'Screaming!'
      : state.stats.treat <= 40
        ? 'Begging'
        : 'Full';
  const thirstNote =
    state.stats.thirst <= 18
      ? 'Yelling!'
      : state.stats.thirst <= 40
        ? 'Thirsty'
        : 'Hydrated';
  const energyNote =
    state.stats.energy <= 24 ? 'Sleepy' : state.stats.energy >= 50 ? 'Rested' : 'Low';

  const statRows = [
    {
      label: 'Mood',
      value: state.stats.mood,
      note: getMoodLabel(state.stats.mood),
      bar: state.stats.mood <= 25 ? 'bg-[#c82834]' : 'bg-[#c82834]',
      noteColor: state.stats.mood <= 25 ? 'text-[#c82834] font-semibold' : 'text-[#675e5b]',
    },
    {
      label: 'Energy',
      value: state.stats.energy,
      note: energyNote,
      bar: state.stats.energy <= 24 ? 'bg-[#d9a21b]' : 'bg-[#1f1b1a]',
      noteColor: state.stats.energy <= 24 ? 'text-[#a8790f] font-medium' : 'text-[#675e5b]',
    },
    {
      label: 'Hunger',
      value: state.stats.treat,
      note: hungerNote,
      bar:
        state.stats.treat <= 18
          ? 'bg-[#c82834]'
          : state.stats.treat <= 40
            ? 'bg-[#d9a21b]'
            : 'bg-[#d9a21b]',
      noteColor:
        state.stats.treat <= 18
          ? 'text-[#c82834] font-semibold'
          : state.stats.treat <= 40
            ? 'text-[#a8790f] font-medium'
            : 'text-[#675e5b]',
    },
    {
      label: 'Thirst',
      value: state.stats.thirst,
      note: thirstNote,
      bar:
        state.stats.thirst <= 18
          ? 'bg-[#c82834]'
          : state.stats.thirst <= 40
            ? 'bg-[#d9a21b]'
            : 'bg-[#3b82a6]',
      noteColor:
        state.stats.thirst <= 18
          ? 'text-[#c82834] font-semibold'
          : state.stats.thirst <= 40
            ? 'text-[#a8790f] font-medium'
            : 'text-[#675e5b]',
    },
  ];

  const openErrands = state.errands.filter((item) => !item.done);
  const previewErrands = [...openErrands, ...state.errands.filter((i) => i.done)].slice(0, 4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left column: Wider Roaming Plushie Stage + Activity Controls */}
      <section className="lg:col-span-6 flex flex-col">
        <PlushStage
          buddyName={state.buddyName}
          speechLine={speechLine}
          animation={animation}
          animationKey={animationKey}
          activity={activity}
          bedPhase={bedPhase}
          mood={mood}
          urgentNeed={urgentNeed}
          posX={posX}
          facing={facing}
          walkDurationMs={walkDurationMs}
          blushActive={blushActive}
          consumeProgress={consumeProgress}
          carryingEmpty={carryingEmpty}
          binOpen={binOpen}
          binDropItem={binDropItem}
          pops={pops}
          onZoneTap={onZoneTap}
          onFloorClick={onFloorClick}
          subtitle={`${state.totalPats} pats`}
        />

        {/* Animation triggers right under the stage */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => onStartActivity('walk')}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium active:scale-[0.98] transition cursor-pointer whitespace-nowrap ${
              activity === 'walk'
                ? 'border-[#c82834] bg-[#fcf0f2] text-[#c82834]'
                : 'border-[#e5dfd9] bg-[#ffffff] text-[#1f1b1a] hover:bg-[#efece7]'
            }`}
          >
            <Footprints className="h-3.5 w-3.5" />
            Walk
          </button>
          <button
            type="button"
            onClick={() => onStartActivity('drink_milk')}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium active:scale-[0.98] transition cursor-pointer whitespace-nowrap ${
              activity === 'drink_milk' || activity === 'drink_matcha'
                ? 'border-[#c82834] bg-[#fcf0f2] text-[#c82834]'
                : state.stats.thirst <= 18
                  ? 'border-[#c82834] bg-[#c82834] text-white'
                  : state.stats.thirst <= 40
                    ? 'border-[#d9a21b] bg-[#fcf9ee] text-[#8a610c]'
                    : 'border-[#e5dfd9] bg-[#ffffff] text-[#1f1b1a] hover:bg-[#efece7]'
            }`}
          >
            <CupSoda className="h-3.5 w-3.5" />
            Drink
          </button>
          <button
            type="button"
            onClick={() => onStartActivity('eat_bread')}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium active:scale-[0.98] transition cursor-pointer whitespace-nowrap ${
              activity === 'eat_bread'
                ? 'border-[#c82834] bg-[#fcf0f2] text-[#c82834]'
                : state.stats.treat <= 18
                  ? 'border-[#c82834] bg-[#c82834] text-white'
                  : state.stats.treat <= 40
                    ? 'border-[#d9a21b] bg-[#fcf9ee] text-[#8a610c]'
                    : 'border-[#e5dfd9] bg-[#ffffff] text-[#1f1b1a] hover:bg-[#efece7]'
            }`}
          >
            <Croissant className="h-3.5 w-3.5" />
            Eat
          </button>
          <button
            type="button"
            onClick={() =>
              onStartActivity(activity === 'sleep' ? 'idle' : 'sleep')
            }
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium active:scale-[0.98] transition cursor-pointer whitespace-nowrap ${
              activity === 'sleep'
                ? 'border-[#c82834] bg-[#fcf0f2] text-[#c82834]'
                : 'border-[#e5dfd9] bg-[#ffffff] text-[#1f1b1a] hover:bg-[#efece7]'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            {activity === 'sleep' ? 'Wake Up' : 'Sleep'}
          </button>
        </div>

        {/* Secondary row: Auto-walk toggle + quick playful tap buttons */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleAutoWander}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                autoWander
                  ? 'border-[#1f1b1a] bg-[#1f1b1a] text-white'
                  : 'border-[#e5dfd9] bg-[#ffffff] text-[#675e5b] hover:text-[#1f1b1a]'
              }`}
            >
              Auto Walk: {autoWander ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => onZoneTap('feet', posX, 76)}
              className="min-h-[36px] rounded-lg border border-[#e5dfd9] bg-[#ffffff] px-3 text-xs font-medium text-[#1f1b1a] hover:bg-[#efece7] transition cursor-pointer whitespace-nowrap"
            >
              Hop
            </button>
            <button
              type="button"
              onClick={() => onZoneTap('cap', posX, 34)}
              className="min-h-[36px] rounded-lg border border-[#e5dfd9] bg-[#ffffff] px-3 text-xs font-medium text-[#1f1b1a] hover:bg-[#efece7] transition cursor-pointer whitespace-nowrap"
            >
              Pat Cap
            </button>
          </div>
          <span className="text-xs text-[#675e5b] tabular-nums">
            {state.punchCount} stamps
          </span>
        </div>
      </section>

      {/* Right column: Status, Refreshment Tray, Quick Errands, Shortcuts */}
      <section className="lg:col-span-6 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-[#e5dfd9] pb-5">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f1b1a] leading-tight">
              Your quiet counter buddy
            </h1>
            <p className="mt-1.5 text-[15px] text-[#675e5b] max-w-xl">
              Watch her stroll across the counter, serve a drink or melon bread, tuck her in to nap, or tap her directly.
            </p>
          </div>
          {activeShiftLabel && (
            <button
              type="button"
              onClick={() => onNavigate('focus')}
              className="text-xs font-medium text-[#c82834] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-end"
            >
              Shift active: {activeShiftLabel}
            </button>
          )}
        </div>

        {/* Desk Comfort Gauges */}
        <div className="rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#1f1b1a]">
              Counter Condition
            </h2>
            <span className="text-xs text-[#675e5b] tabular-nums">
              {state.totalTreats} treats · {Object.keys(state.unlockedStamps).length}/6 stamps
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {statRows.map((row) => (
              <div key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-[#1f1b1a]">{row.label}</span>
                  <span className="font-mono text-xs text-[#675e5b] tabular-nums">
                    {row.value}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#efece7] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-transform duration-300 origin-left ${row.bar}`}
                    style={{ transform: `scaleX(${row.value / 100})` }}
                  />
                </div>
                <span className={`text-xs ${row.noteColor}`}>{row.note}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Refreshments / Care Tray (triggers matching animations!) */}
        <div>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-[#1f1b1a]">
              Refreshment Tray
            </h2>
            <span className="text-xs text-[#675e5b]">Starts animated action</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CARE_TREATS.map((treat) => (
              <button
                key={treat.id}
                type="button"
                onClick={() => onGiveTreat(treat)}
                className="group min-h-[60px] flex items-center gap-3.5 rounded-2xl border border-[#e5dfd9] bg-[#ffffff] px-4 py-3 text-left hover:border-[#c82834]/45 hover:bg-[#fcfaf8] active:scale-[0.99] transition cursor-pointer"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4f2ef] group-hover:bg-[#fcf0f2] transition-colors">
                  {TREAT_ICONS[treat.id]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-[#1f1b1a] truncate">
                    {treat.name}
                  </span>
                  <span className="block text-xs text-[#675e5b] truncate">
                    {treat.detail}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Errands Preview */}
        <div className="rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#1f1b1a]">
              Today’s Clipboard
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('stamps')}
              className="text-xs font-medium text-[#c82834] hover:underline cursor-pointer whitespace-nowrap"
            >
              Open full list
            </button>
          </div>

          <form onSubmit={handleSubmitErrand} className="flex gap-2 mb-4">
            <input
              type="text"
              value={newErrand}
              onChange={(e) => setNewErrand(e.target.value)}
              placeholder="Write a quick errand..."
              aria-label="Write a quick errand"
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

          {previewErrands.length === 0 ? (
            <p className="text-sm text-[#675e5b] py-3">
              Nothing on the clipboard yet. Add one small errand above.
            </p>
          ) : (
            <ul className="divide-y divide-[#efeae4]">
              {previewErrands.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onToggleErrand(item.id)}
                    className="w-full min-h-[48px] flex items-center gap-3 py-2.5 text-left cursor-pointer group"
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
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Two direct links to Focus & Booth */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('focus')}
            className="min-h-[64px] flex items-center gap-3.5 rounded-2xl border border-[#e5dfd9] bg-[#efece7]/70 px-4 py-3 text-left hover:bg-[#efece7] transition cursor-pointer"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ffffff] border border-[#e5dfd9]">
              <Timer className="h-4 w-4 text-[#c82834]" />
            </span>
            <span>
              <span className="block text-sm font-medium text-[#1f1b1a]">
                Focus Shift Timer
              </span>
              <span className="block text-xs text-[#675e5b]">
                Work beside her with rain audio
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('booth')}
            className="min-h-[64px] flex items-center gap-3.5 rounded-2xl border border-[#e5dfd9] bg-[#efece7]/70 px-4 py-3 text-left hover:bg-[#efece7] transition cursor-pointer"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ffffff] border border-[#e5dfd9]">
              <Camera className="h-4 w-4 text-[#c82834]" />
            </span>
            <span>
              <span className="block text-sm font-medium text-[#1f1b1a]">
                Polaroid Photo Booth
              </span>
              <span className="block text-xs text-[#675e5b]">
                Frame her photo & save a PNG
              </span>
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
