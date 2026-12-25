import { useCallback, useEffect, useState } from 'react';
import {
  AmbientSound,
  CareTreat,
  CompanionState,
  ErrandItem,
  PlushZone,
  ShiftRecord,
} from '../types';
import {
  INITIAL_GREETINGS,
  ZONE_LINES,
  pickRandom,
} from '../data/companionData';

const STORAGE_KEY = 'red_cap_desk_state_v1';

const DEFAULT_ERRANDS: ErrandItem[] = [
  {
    id: 'err-1',
    text: 'Clear off one small corner of your desk',
    done: false,
    createdAt: Date.now() - 1000 * 60 * 30,
  },
  {
    id: 'err-2',
    text: 'Drink a glass of water before the next shift',
    done: false,
    createdAt: Date.now() - 1000 * 60 * 20,
  },
  {
    id: 'err-3',
    text: 'Pick one thing to finish today',
    done: false,
    createdAt: Date.now() - 1000 * 60 * 10,
  },
];

function createDefaultState(): CompanionState {
  return {
    buddyName: 'Kaai Yuki',
    soundEnabled: true,
    ambientSound: 'off',
    ambientVolume: 0.55,
    stats: {
      mood: 74,
      energy: 82,
      treat: 62,
      thirst: 72,
    },
    totalPats: 0,
    totalTreats: 0,
    polaroidsSaved: 0,
    unlockedStamps: {},
    errands: DEFAULT_ERRANDS,
    shiftHistory: [],
    lastInteractionAt: Date.now(),
    punchCount: 0,
  };
}

function clamp(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function loadState(): CompanionState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<CompanionState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      buddyName:
        !parsed.buddyName || parsed.buddyName === 'Red Cap'
          ? 'Kaai Yuki'
          : parsed.buddyName,
      stats: {
        ...defaults.stats,
        ...(parsed.stats ?? {}),
        thirst:
          typeof parsed.stats?.thirst === 'number'
            ? clamp(parsed.stats.thirst)
            : defaults.stats.thirst,
      },
      errands: Array.isArray(parsed.errands) ? parsed.errands : defaults.errands,
      shiftHistory: Array.isArray(parsed.shiftHistory) ? parsed.shiftHistory : [],
      unlockedStamps:
        parsed.unlockedStamps && typeof parsed.unlockedStamps === 'object'
          ? parsed.unlockedStamps
          : {},
    };
  } catch {
    return createDefaultState();
  }
}

export function useCompanionState() {
  const [state, setState] = useState<CompanionState>(loadState);
  const [speechLine, setSpeechLine] = useState<string>(() =>
    pickRandom(INITIAL_GREETINGS)
  );
  const [recentStampId, setRecentStampId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showStampNotice = useCallback((id: string) => {
    setRecentStampId(id);
    window.setTimeout(() => {
      setRecentStampId((current) => (current === id ? null : current));
    }, 3400);
  }, []);

  const recordZoneInteraction = useCallback(
    (zone: PlushZone) => {
      setSpeechLine((prev) => pickRandom(ZONE_LINES[zone], prev));

      setState((prev) => {
        const nextPats = prev.totalPats + 1;
        const unlocked = { ...prev.unlockedStamps };
        if (!unlocked.first_pat) {
          unlocked.first_pat = Date.now();
          showStampNotice('first_pat');
        }
        if (nextPats >= 15 && !unlocked.regular) {
          unlocked.regular = Date.now();
          showStampNotice('regular');
        }

        return {
          ...prev,
          totalPats: nextPats,
          stats: {
            mood: clamp(prev.stats.mood + (zone === 'face' ? 6 : 4)),
            energy: clamp(prev.stats.energy + (zone === 'feet' ? -1 : 1)),
            treat: prev.stats.treat,
            thirst: prev.stats.thirst,
          },
          unlockedStamps: unlocked,
          lastInteractionAt: Date.now(),
        };
      });
    },
    [showStampNotice]
  );

  const adjustStats = useCallback(
    (delta: { mood?: number; energy?: number; treat?: number; thirst?: number }) => {
      setState((prev) => ({
        ...prev,
        stats: {
          mood: clamp(prev.stats.mood + (delta.mood ?? 0)),
          energy: clamp(prev.stats.energy + (delta.energy ?? 0)),
          treat: clamp(prev.stats.treat + (delta.treat ?? 0)),
          thirst: clamp(prev.stats.thirst + (delta.thirst ?? 0)),
        },
      }));
    },
    []
  );

  const giveTreat = useCallback(
    (treat: CareTreat) => {
      setSpeechLine((prev) => pickRandom(treat.lines, prev));

      setState((prev) => {
        const nextTreats = prev.totalTreats + 1;
        const unlocked = { ...prev.unlockedStamps };
        if (nextTreats >= 3 && !unlocked.tea_break) {
          unlocked.tea_break = Date.now();
          showStampNotice('tea_break');
        }

        return {
          ...prev,
          totalTreats: nextTreats,
          stats: {
            mood: clamp(prev.stats.mood + treat.moodDelta),
            energy: clamp(prev.stats.energy + treat.energyDelta),
            treat: clamp(prev.stats.treat + treat.snackDelta),
            thirst: clamp(prev.stats.thirst + treat.thirstDelta),
          },
          unlockedStamps: unlocked,
          lastInteractionAt: Date.now(),
        };
      });
    },
    [showStampNotice]
  );

  const addErrand = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      errands: [
        {
          id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: trimmed,
          done: false,
          createdAt: Date.now(),
        },
        ...prev.errands,
      ],
    }));
    setSpeechLine('Added to the counter clipboard.');
  }, []);

  const toggleErrand = useCallback(
    (id: string) => {
      setState((prev) => {
        let justCompleted = false;
        const updated = prev.errands.map((item) => {
          if (item.id !== id) return item;
          const nextDone = !item.done;
          if (nextDone) justCompleted = true;
          return {
            ...item,
            done: nextDone,
            completedAt: nextDone ? Date.now() : undefined,
          };
        });

        const doneCount = updated.filter((e) => e.done).length;
        const unlocked = { ...prev.unlockedStamps };
        if (doneCount >= 3 && !unlocked.errand_clerk) {
          unlocked.errand_clerk = Date.now();
          showStampNotice('errand_clerk');
        }

        if (justCompleted) {
          setSpeechLine('Checked off cleanly. Good pace.');
        }

        return {
          ...prev,
          errands: updated,
          punchCount: justCompleted ? prev.punchCount + 1 : prev.punchCount,
          stats: justCompleted
            ? {
                ...prev.stats,
                mood: clamp(prev.stats.mood + 5),
              }
            : prev.stats,
          unlockedStamps: unlocked,
        };
      });
    },
    [showStampNotice]
  );

  const deleteErrand = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      errands: prev.errands.filter((item) => item.id !== id),
    }));
  }, []);

  const recordCompletedShift = useCallback(
    (label: string, minutes: number) => {
      const record: ShiftRecord = {
        id: `shift-${Date.now()}`,
        label: label.trim() || 'Quiet Focus Shift',
        minutes,
        completedAt: Date.now(),
      };

      setState((prev) => {
        const unlocked = { ...prev.unlockedStamps };
        if (!unlocked.first_shift) {
          unlocked.first_shift = Date.now();
          showStampNotice('first_shift');
        }

        return {
          ...prev,
          shiftHistory: [record, ...prev.shiftHistory].slice(0, 20),
          punchCount: prev.punchCount + 1,
          stats: {
            mood: clamp(prev.stats.mood + 10),
            energy: clamp(prev.stats.energy - 8),
            treat: clamp(prev.stats.treat - 5),
            thirst: clamp(prev.stats.thirst - 6),
          },
          unlockedStamps: unlocked,
        };
      });

      setSpeechLine('Shift complete. Stamp issued.');
    },
    [showStampNotice]
  );

  const recordPolaroidSaved = useCallback(() => {
    setState((prev) => {
      const unlocked = { ...prev.unlockedStamps };
      if (!unlocked.polaroid) {
        unlocked.polaroid = Date.now();
        showStampNotice('polaroid');
      }
      return {
        ...prev,
        polaroidsSaved: prev.polaroidsSaved + 1,
        unlockedStamps: unlocked,
      };
    });
    setSpeechLine('Saved to your folder. Very neat.');
  }, [showStampNotice]);

  const setBuddyName = useCallback((name: string) => {
    const clean = name.trim().slice(0, 24);
    if (!clean) return;
    setState((prev) => ({ ...prev, buddyName: clean }));
    setSpeechLine(`Name badge updated to ${clean}.`);
  }, []);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, soundEnabled: enabled }));
  }, []);

  const setAmbientSoundPref = useCallback((ambientSound: AmbientSound) => {
    setState((prev) => ({ ...prev, ambientSound }));
  }, []);

  const setAmbientVolume = useCallback((ambientVolume: number) => {
    setState((prev) => ({
      ...prev,
      ambientVolume: Math.max(0, Math.min(1, ambientVolume)),
    }));
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = createDefaultState();
    setState(fresh);
    setSpeechLine(pickRandom(INITIAL_GREETINGS));
    setRecentStampId(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    state,
    speechLine,
    setSpeechLine,
    recentStampId,
    recordZoneInteraction,
    adjustStats,
    giveTreat,
    addErrand,
    toggleErrand,
    deleteErrand,
    recordCompletedShift,
    recordPolaroidSaved,
    setBuddyName,
    setSoundEnabled,
    setAmbientSoundPref,
    setAmbientVolume,
    resetAllData,
  };
}
