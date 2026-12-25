import React from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  AmbientSound,
  BedPhase,
  CompanionState,
  PlushActivity,
  PlushAnimation,
  PlushMood,
  PlushZone,
} from '../types';
import { FloatingPop, PlushStage } from './PlushStage';

interface FocusViewProps {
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
  blushActive: boolean;
  consumeProgress: number;
  carryingEmpty: 'milk' | 'matcha' | null;
  binOpen: boolean;
  binDropItem: 'milk' | 'matcha' | null;
  pops: FloatingPop[];
  onZoneTap: (zone: PlushZone, xPercent?: number, yPercent?: number) => void;
  onFloorClick: (targetXPercent: number) => void;
  shiftMinutes: number;
  secondsLeft: number;
  isRunning: boolean;
  shiftLabel: string;
  onShiftLabelChange: (label: string) => void;
  onSelectDuration: (minutes: number) => void;
  onToggleRun: () => void;
  onResetTimer: () => void;
  onCompleteEarly: () => void;
  onAmbientChange: (sound: AmbientSound) => void;
  onVolumeChange: (volume: number) => void;
}

const DURATIONS = [
  { minutes: 5, label: '5 min Break' },
  { minutes: 15, label: '15 min' },
  { minutes: 25, label: '25 min' },
  { minutes: 45, label: '45 min' },
];

const AMBIENT_OPTIONS: { id: AmbientSound; label: string }[] = [
  { id: 'off', label: 'Off' },
  { id: 'rain', label: 'Rain' },
  { id: 'hum', label: 'Warm Hum' },
  { id: 'clock', label: 'Clock Tick' },
];

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusView({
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
  blushActive,
  consumeProgress,
  carryingEmpty,
  binOpen,
  binDropItem,
  pops,
  onZoneTap,
  onFloorClick,
  shiftMinutes,
  secondsLeft,
  isRunning,
  shiftLabel,
  onShiftLabelChange,
  onSelectDuration,
  onToggleRun,
  onResetTimer,
  onCompleteEarly,
  onAmbientChange,
  onVolumeChange,
}: FocusViewProps) {
  const totalSeconds = Math.max(1, shiftMinutes * 60);
  const progress = Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds));
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const totalMinutesLogged = state.shiftHistory.reduce((acc, s) => acc + s.minutes, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Timer Panel */}
      <section className="lg:col-span-7 flex flex-col gap-6">
        <div className="border-b border-[#e5dfd9] pb-5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f1b1a]">
            Focus Shift
          </h1>
          <p className="mt-1.5 text-[15px] text-[#675e5b]">
            Pick a shift length and work alongside {state.buddyName}. Finished shifts add a red stamp to your punch card.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-6 sm:p-8 flex flex-col items-center">
          {/* Duration selector */}
          <div className="w-full max-w-md flex flex-wrap justify-center gap-1.5 p-1 rounded-xl bg-[#efece7] mb-7">
            {DURATIONS.map((opt) => {
              const active = shiftMinutes === opt.minutes;
              return (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => onSelectDuration(opt.minutes)}
                  className={`flex-1 min-w-[78px] min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#ffffff] text-[#1f1b1a] shadow-sm'
                      : 'text-[#675e5b] hover:text-[#1f1b1a]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Circular countdown ring */}
          <div className="relative flex items-center justify-center mb-7">
            <svg width="224" height="224" viewBox="0 0 224 224" className="-rotate-90">
              <circle
                cx="112"
                cy="112"
                r={radius}
                fill="none"
                stroke="#efece7"
                strokeWidth="10"
              />
              <circle
                cx="112"
                cy="112"
                r={radius}
                fill="none"
                stroke={isRunning ? '#c82834' : '#1f1b1a'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight text-[#1f1b1a] tabular-nums">
                {formatTime(secondsLeft)}
              </span>
              <span className="mt-1.5 text-xs text-[#675e5b]">
                {isRunning
                  ? 'Shift in progress'
                  : secondsLeft === totalSeconds
                    ? 'Ready to begin'
                    : 'Paused'}
              </span>
            </div>
          </div>

          {/* Label input */}
          <div className="w-full max-w-sm mb-6">
            <label
              htmlFor="shift-label"
              className="block text-xs font-medium text-[#675e5b] mb-1.5"
            >
              Shift note
            </label>
            <input
              id="shift-label"
              type="text"
              value={shiftLabel}
              onChange={(e) => onShiftLabelChange(e.target.value)}
              placeholder="e.g., Reading chapter 3, replying to mail"
              className="min-h-[44px] w-full rounded-xl border border-[#e5dfd9] bg-[#f7f5f2] px-3.5 text-sm text-[#1f1b1a] placeholder:text-[#867c78] focus:border-[#c82834] focus:bg-[#ffffff] focus:outline-none"
            />
          </div>

          {/* Primary controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onToggleRun}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#c82834] px-6 text-sm font-medium text-white hover:bg-[#ad202b] active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
            >
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isRunning ? 'Pause Shift' : secondsLeft < totalSeconds ? 'Resume Shift' : 'Start Shift'}
            </button>
            <button
              type="button"
              onClick={onResetTimer}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-[#e5dfd9] bg-[#ffffff] px-4 text-sm font-medium text-[#1f1b1a] hover:bg-[#efece7] transition cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            {secondsLeft < totalSeconds && secondsLeft > 0 && (
              <button
                type="button"
                onClick={onCompleteEarly}
                className="min-h-[48px] rounded-xl px-4 text-sm font-medium text-[#675e5b] hover:text-[#1f1b1a] hover:bg-[#efece7] transition cursor-pointer whitespace-nowrap"
              >
                Finish & Stamp
              </button>
            )}
          </div>
        </div>

        {/* Ambient sound panel */}
        <div className="rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              {state.ambientSound === 'off' ? (
                <VolumeX className="h-4 w-4 text-[#675e5b]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#c82834]" />
              )}
              <h2 className="font-display text-base font-semibold text-[#1f1b1a]">
                Background Audio
              </h2>
            </div>
            <span className="text-xs text-[#675e5b]">
              Synthesized locally · no external audio
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#efece7] mb-4">
            {AMBIENT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onAmbientChange(opt.id)}
                className={`flex-1 min-w-[72px] min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer whitespace-nowrap ${
                  state.ambientSound === opt.id
                    ? 'bg-[#ffffff] text-[#1f1b1a] shadow-sm'
                    : 'text-[#675e5b] hover:text-[#1f1b1a]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="ambient-vol" className="text-xs text-[#675e5b] whitespace-nowrap">
              Volume
            </label>
            <input
              id="ambient-vol"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={state.ambientVolume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="flex-1 accent-[#c82834] cursor-pointer"
            />
            <span className="font-mono text-xs text-[#675e5b] tabular-nums w-9 text-right">
              {Math.round(state.ambientVolume * 100)}%
            </span>
          </div>
        </div>
      </section>

      {/* Right: Quiet plushie watch & recent shift log */}
      <aside className="lg:col-span-5 flex flex-col gap-6">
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
          compact
          subtitle={isRunning ? 'Keeping watch' : 'Standing by'}
        />

        <div className="rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-5">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-[#1f1b1a]">
              Recent Shifts
            </h2>
            <span className="text-xs text-[#675e5b] tabular-nums">
              {state.shiftHistory.length} shifts · {totalMinutesLogged} min
            </span>
          </div>

          {state.shiftHistory.length === 0 ? (
            <p className="text-sm text-[#675e5b] py-2">
              Complete your first timer to record it on the shift log.
            </p>
          ) : (
            <ul className="divide-y divide-[#efeae4]">
              {state.shiftHistory.slice(0, 5).map((shift) => (
                <li
                  key={shift.id}
                  className="py-2.5 flex items-baseline justify-between gap-3"
                >
                  <span className="text-sm text-[#1f1b1a] truncate">
                    {shift.label}
                  </span>
                  <span className="font-mono text-xs text-[#675e5b] tabular-nums whitespace-nowrap shrink-0">
                    {shift.minutes}m ·{' '}
                    {new Date(shift.completedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
