import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Camera, Home, Timer } from 'lucide-react';
import {
  AmbientSound,
  AppView,
  BedPhase,
  CareTreat,
  PlushActivity,
  PlushAnimation,
  PlushMood,
  PlushZone,
} from './types';
import {
  BEG_DRINK_LINES,
  BEG_FOOD_LINES,
  FOCUS_DONE_LINES,
  FOCUS_IDLE_LINES,
  HAPPY_DRINK_LINES,
  HAPPY_FED_LINES,
  SCREAM_DRINK_LINES,
  SCREAM_FOOD_LINES,
  STAMP_DEFINITIONS,
  TIRED_LINES,
  pickRandom,
} from './data/companionData';
import { useCompanionState } from './hooks/useCompanionState';
import {
  playBlushSound,
  playHopSound,
  playPatSound,
  playShiftCompleteSound,
  playShutterSound,
  playStampSound,
  playTreatSound,
  setAmbientSound,
  stopAmbientSound,
} from './utils/sound';
import { FloatingPop } from './components/PlushStage';
import { DeskView } from './components/DeskView';
import { FocusView } from './components/FocusView';
import { BoothView } from './components/BoothView';
import { StampsView } from './components/StampsView';

const NAV_ITEMS: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'desk', label: 'Desk', icon: Home },
  { id: 'focus', label: 'Focus', icon: Timer },
  { id: 'booth', label: 'Booth', icon: Camera },
  { id: 'stamps', label: 'Stamps', icon: Award },
];

const CUSHION_X = 32;
const BIN_X = 76;
const MIN_WALK_X = 24;
const MAX_WALK_X = 76;

function formatCompactTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const {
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
  } = useCompanionState();

  const [view, setView] = useState<AppView>('desk');
  const [animation, setAnimation] = useState<PlushAnimation>('none');
  const [animationKey, setAnimationKey] = useState(0);
  const [blushActive, setBlushActive] = useState(false);
  const [pops, setPops] = useState<FloatingPop[]>([]);

  // Lively roaming & activity state
  const [activity, setActivity] = useState<PlushActivity>('idle');
  const [bedPhase, setBedPhase] = useState<BedPhase>('none');
  const [happyBoost, setHappyBoost] = useState(false);
  const [posX, setPosX] = useState(52);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [walkDurationMs, setWalkDurationMs] = useState(1400);
  const [autoWander, setAutoWander] = useState(true);

  // Live eating / drinking depletion & trash bin toss state
  const [consumeProgress, setConsumeProgress] = useState(0);
  const [carryingEmpty, setCarryingEmpty] = useState<'milk' | 'matcha' | null>(null);
  const [binOpen, setBinOpen] = useState(false);
  const [binDropItem, setBinDropItem] = useState<'milk' | 'matcha' | null>(null);

  const posXRef = useRef(52);
  posXRef.current = posX;
  const activityRef = useRef<PlushActivity>('idle');
  activityRef.current = activity;
  const bedPhaseRef = useRef<BedPhase>('none');
  bedPhaseRef.current = bedPhase;
  const needAlertRef = useRef<'none' | 'beg_food' | 'scream_food' | 'beg_drink' | 'scream_drink' | 'tired'>('none');

  const popIdRef = useRef(0);
  const animTimeoutRef = useRef<number | null>(null);
  const blushTimeoutRef = useRef<number | null>(null);
  const happyTimeoutRef = useRef<number | null>(null);
  const walkEndTimeoutRef = useRef<number | null>(null);
  const activityEndTimeoutRef = useRef<number | null>(null);
  const binCloseTimeoutRef = useRef<number | null>(null);
  const bedTimersRef = useRef<number[]>([]);

  // Persistent Focus Shift timer state (keeps ticking across views)
  const [shiftMinutes, setShiftMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [shiftLabel, setShiftLabel] = useState('');

  const clearBedTimers = useCallback(() => {
    bedTimersRef.current.forEach((id) => window.clearTimeout(id));
    bedTimersRef.current = [];
  }, []);

  const clearMotionTimers = useCallback(() => {
    if (walkEndTimeoutRef.current !== null) {
      window.clearTimeout(walkEndTimeoutRef.current);
      walkEndTimeoutRef.current = null;
    }
    if (activityEndTimeoutRef.current !== null) {
      window.clearTimeout(activityEndTimeoutRef.current);
      activityEndTimeoutRef.current = null;
    }
    if (binCloseTimeoutRef.current !== null) {
      window.clearTimeout(binCloseTimeoutRef.current);
      binCloseTimeoutRef.current = null;
    }
    clearBedTimers();
  }, [clearBedTimers]);

  const resetConsumeState = useCallback(() => {
    setConsumeProgress(0);
    setCarryingEmpty(null);
    setBinOpen(false);
    setBinDropItem(null);
  }, []);

  const pushPop = useCallback((label: string, xPercent = 50, yPercent = 30) => {
    popIdRef.current += 1;
    const id = popIdRef.current;
    setPops((prev) => [...prev.slice(-4), { id, label, xPercent, yPercent }]);
    window.setTimeout(() => {
      setPops((prev) => prev.filter((item) => item.id !== id));
    }, 980);
  }, []);

  const triggerHappy = useCallback((durationMs = 4500) => {
    if (happyTimeoutRef.current !== null) {
      window.clearTimeout(happyTimeoutRef.current);
    }
    setHappyBoost(true);
    happyTimeoutRef.current = window.setTimeout(() => {
      setHappyBoost(false);
    }, durationMs);
  }, []);

  const triggerAnimation = useCallback((next: PlushAnimation, durationMs = 520) => {
    if (animTimeoutRef.current !== null) {
      window.clearTimeout(animTimeoutRef.current);
    }
    setAnimation(next);
    setAnimationKey((k) => k + 1);
    animTimeoutRef.current = window.setTimeout(() => {
      setAnimation('none');
    }, durationMs);
  }, []);

  const walkToSpot = useCallback(
    (
      targetX: number,
      afterActivity: PlushActivity = 'idle',
      holdMs?: number,
      onArrive?: () => void
    ) => {
      clearMotionTimers();
      setBedPhase('none');
      const clamped = Math.max(MIN_WALK_X, Math.min(MAX_WALK_X, targetX));
      const distance = Math.abs(clamped - posXRef.current);

      if (distance < 3) {
        if (onArrive) {
          onArrive();
          return;
        }
        setActivity(afterActivity);
        if (holdMs) {
          activityEndTimeoutRef.current = window.setTimeout(() => {
            setActivity((curr) => (curr === afterActivity ? 'idle' : curr));
          }, holdMs);
        }
        return;
      }

      const duration = Math.max(680, Math.min(2800, Math.round(distance * 44)));
      setFacing(clamped < posXRef.current ? -1 : 1);
      setWalkDurationMs(duration);
      setActivity('walk');
      setPosX(clamped);

      walkEndTimeoutRef.current = window.setTimeout(() => {
        if (onArrive) {
          onArrive();
          return;
        }
        setActivity(afterActivity);
        if (holdMs) {
          activityEndTimeoutRef.current = window.setTimeout(() => {
            setActivity((curr) => (curr === afterActivity ? 'idle' : curr));
          }, holdMs);
        }
      }, duration);
    },
    [clearMotionTimers]
  );

  const beginBedtimeSequence = useCallback(() => {
    clearBedTimers();
    setActivity('sleep');
    setBedPhase('sit');
    setSpeechLine('Sitting down on the bed.');

    const t1 = window.setTimeout(() => {
      setBedPhase('lay');
      setSpeechLine('Lying down on the pillow.');
    }, 750);

    const t2 = window.setTimeout(() => {
      setBedPhase('cover');
      setSpeechLine('Pulling the covers up.');
    }, 1550);

    const t3 = window.setTimeout(() => {
      setBedPhase('asleep');
      setSpeechLine('All tucked in. Taking a ten-second nap.');
    }, 2950);

    bedTimersRef.current = [t1, t2, t3];
  }, [clearBedTimers, setSpeechLine]);

  const beginWakeUpSequence = useCallback(() => {
    const phase = bedPhaseRef.current;
    if (phase === 'uncover' || phase === 'sit_up' || phase === 'stretch' || phase === 'stand') {
      return;
    }

    clearBedTimers();
    setActivity('sleep');
    const needsUncover = phase === 'asleep' || phase === 'cover' || phase === 'none';

    const scheduleFromSitUp = (delayMs: number) => {
      const tSit = window.setTimeout(() => {
        setBedPhase('sit_up');
        setSpeechLine('Sitting up slowly.');
      }, delayMs);

      const tStretch = window.setTimeout(() => {
        setBedPhase('stretch');
        setSpeechLine('Big morning stretch!');
      }, delayMs + 720);

      const tStand = window.setTimeout(() => {
        setBedPhase('stand');
        setSpeechLine(
          pickRandom([
            'Ten-second nap complete. Ready again.',
            'Wide awake. That was a good nap.',
            'Nap logged. Cap is still straight.',
          ])
        );
      }, delayMs + 1900);

      const tDone = window.setTimeout(() => {
        setBedPhase('none');
        setActivity('idle');
        adjustStats({ energy: 42, mood: 10 });
        needAlertRef.current = 'none';
        triggerHappy(3200);
        pushPop('Refreshed!', CUSHION_X, 28);
      }, delayMs + 2400);

      bedTimersRef.current.push(tSit, tStretch, tStand, tDone);
    };

    if (needsUncover) {
      setBedPhase('uncover');
      setSpeechLine('Untucking the covers.');
      scheduleFromSitUp(1200);
    } else {
      scheduleFromSitUp(0);
    }
  }, [adjustStats, clearBedTimers, pushPop, setSpeechLine, triggerHappy]);

  const tossDrinkInBin = useCallback(
    (item: 'milk' | 'matcha') => {
      clearMotionTimers();
      setCarryingEmpty(item);
      setSpeechLine(
        item === 'milk'
          ? 'Carton empty. Taking it to the bin.'
          : 'Cup empty. Tossing it neatly in the bin.'
      );

      const startToss = () => {
        setActivity('toss_bin');
        setCarryingEmpty(null);
        setBinOpen(true);
        setBinDropItem(item);
        playStampSound(state.soundEnabled);
        pushPop('In the bin!', 86, 62);

        binCloseTimeoutRef.current = window.setTimeout(() => {
          setBinDropItem(null);
          setBinOpen(false);
          setConsumeProgress(0);
          setActivity('idle');
          setSpeechLine('All cleaned up.');
        }, 850);
      };

      const distance = Math.abs(BIN_X - posXRef.current);
      if (distance < 4) {
        startToss();
        return;
      }

      const duration = Math.max(680, Math.min(2400, Math.round(distance * 40)));
      setFacing(1);
      setWalkDurationMs(duration);
      setActivity('walk');
      setPosX(BIN_X);

      walkEndTimeoutRef.current = window.setTimeout(() => {
        startToss();
      }, duration);
    },
    [clearMotionTimers, pushPop, setSpeechLine, state.soundEnabled]
  );

  // Smooth progressive depletion while eating or drinking
  useEffect(() => {
    const isConsuming =
      activity === 'drink_milk' ||
      activity === 'drink_matcha' ||
      activity === 'eat_bread';
    if (!isConsuming) return;

    const totalMs = 6800;
    const stepMs = 100;
    const startedAt = Date.now();
    setConsumeProgress(0);

    const id = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(1, elapsed / totalMs);
      setConsumeProgress(pct);

      if (pct >= 1) {
        window.clearInterval(id);
        if (activity === 'eat_bread') {
          setConsumeProgress(0);
          setActivity('idle');
          triggerAnimation('hop', 500);
          pushPop('All gone!', posXRef.current, 28);
          setSpeechLine('All gone. Not a crumb left.');
        } else {
          tossDrinkInBin(activity === 'drink_matcha' ? 'matcha' : 'milk');
        }
      }
    }, stepMs);

    return () => window.clearInterval(id);
  }, [activity, pushPop, setSpeechLine, tossDrinkInBin, triggerAnimation]);

  // Automatically wake up with full untuck -> sit -> stretch -> stand after 10s asleep
  useEffect(() => {
    if (activity !== 'sleep' || bedPhase !== 'asleep') return;

    const wakeTimer = window.setTimeout(() => {
      beginWakeUpSequence();
    }, 10000);

    return () => window.clearTimeout(wakeTimer);
  }, [activity, bedPhase, beginWakeUpSequence]);

  const startActivity = useCallback(
    (next: PlushActivity) => {
      if (next === 'idle' && activityRef.current === 'sleep') {
        beginWakeUpSequence();
        return;
      }

      clearMotionTimers();
      resetConsumeState();
      setBedPhase('none');

      if (next === 'walk') {
        const current = posXRef.current;
        const candidate =
          current < 50
            ? 56 + Math.random() * (MAX_WALK_X - 56)
            : MIN_WALK_X + Math.random() * (44 - MIN_WALK_X);
        setSpeechLine(pickRandom(['Taking a small stroll.', 'Checking the counter.', 'Red sneakers in motion.']));
        walkToSpot(candidate, 'idle');
        return;
      }

      if (next === 'sleep') {
        setSpeechLine('Heading to bed for a quick nap.');
        walkToSpot(CUSHION_X, 'sleep', undefined, beginBedtimeSequence);
        return;
      }

      if (next === 'drink_milk') {
        playTreatSound(state.soundEnabled);
        adjustStats({ thirst: 36, mood: 18, energy: 8, treat: 6 });
        setSpeechLine(pickRandom(HAPPY_DRINK_LINES));
        triggerHappy(4800);
        triggerAnimation('hop', 480);
        needAlertRef.current = 'none';
        pushPop('Happy!', posXRef.current, 28);
        setActivity('drink_milk');
        return;
      }

      if (next === 'drink_matcha') {
        playTreatSound(state.soundEnabled);
        adjustStats({ thirst: 30, mood: 16, energy: 18, treat: 4 });
        setSpeechLine(pickRandom(HAPPY_DRINK_LINES));
        triggerHappy(4800);
        triggerAnimation('hop', 480);
        needAlertRef.current = 'none';
        pushPop('Happy!', posXRef.current, 28);
        setActivity('drink_matcha');
        return;
      }

      if (next === 'eat_bread') {
        playTreatSound(state.soundEnabled);
        adjustStats({ treat: 34, mood: 18, energy: 10, thirst: -4 });
        setSpeechLine(pickRandom(HAPPY_FED_LINES));
        triggerHappy(4800);
        triggerAnimation('hop', 480);
        needAlertRef.current = 'none';
        pushPop('Happy!', posXRef.current, 28);
        setActivity('eat_bread');
        return;
      }

      setActivity('idle');
      setSpeechLine('Awake. Ready at the counter.');
    },
    [
      adjustStats,
      beginBedtimeSequence,
      beginWakeUpSequence,
      clearMotionTimers,
      pushPop,
      resetConsumeState,
      setSpeechLine,
      state.soundEnabled,
      triggerAnimation,
      triggerHappy,
      walkToSpot,
    ]
  );

  // Automatic friendly wandering loop (waits on user when hungry/thirsty/tired!)
  useEffect(() => {
    if (!autoWander) return;

    const initialKick = window.setTimeout(() => {
      if (activityRef.current === 'idle') {
        const startTarget = 60 + Math.random() * (MAX_WALK_X - 60);
        walkToSpot(startTarget, 'idle');
      }
    }, 1100);

    const interval = window.setInterval(() => {
      if (activityRef.current !== 'idle') return;
      if (state.stats.treat <= 40 || state.stats.thirst <= 40 || state.stats.energy <= 24) {
        return;
      }
      const nextSpot = MIN_WALK_X + Math.random() * (MAX_WALK_X - MIN_WALK_X);
      walkToSpot(nextSpot, 'idle');
    }, 5200);

    return () => {
      window.clearTimeout(initialKick);
      window.clearInterval(interval);
    };
  }, [autoWander, state.stats.energy, state.stats.thirst, state.stats.treat, walkToSpot]);

  // Live energy, hunger & thirst drain while awake
  useEffect(() => {
    const id = window.setInterval(() => {
      const currActivity = activityRef.current;
      if (
        currActivity === 'sleep' ||
        currActivity === 'drink_milk' ||
        currActivity === 'drink_matcha' ||
        currActivity === 'eat_bread' ||
        currActivity === 'toss_bin'
      ) {
        return;
      }

      adjustStats({
        energy: -2,
        treat: -2,
        thirst: -3,
        mood: needAlertRef.current.startsWith('scream')
          ? -3
          : needAlertRef.current.startsWith('beg')
            ? -1
            : 0,
      });
    }, 3500);

    return () => window.clearInterval(id);
  }, [adjustStats]);

  // React to energy, hunger, and thirst thresholds (tired->bed, sad->beg, angry->scream)
  useEffect(() => {
    const { energy, treat, thirst } = state.stats;
    if (activity === 'sleep' || activity === 'drink_milk' || activity === 'drink_matcha' || activity === 'eat_bread' || activity === 'toss_bin') {
      return;
    }

    // Priority 1: Low energy -> tired, walks to bed & sleeps automatically
    if (energy <= 24) {
      if (needAlertRef.current !== 'tired') {
        needAlertRef.current = 'tired';
        setSpeechLine(pickRandom(TIRED_LINES));
        pushPop('Sleepy...', posXRef.current, 28);
        walkToSpot(CUSHION_X, 'sleep', undefined, beginBedtimeSequence);
      }
      return;
    }

    // Priority 2: Critically low hunger or thirst -> ANGRY & SCREAMING / YELLING
    if (treat <= 18) {
      if (needAlertRef.current !== 'scream_food') {
        needAlertRef.current = 'scream_food';
        setSpeechLine(pickRandom(SCREAM_FOOD_LINES));
        pushPop('FEED ME!', posXRef.current, 24);
      }
      return;
    }
    if (thirst <= 18) {
      if (needAlertRef.current !== 'scream_drink') {
        needAlertRef.current = 'scream_drink';
        setSpeechLine(pickRandom(SCREAM_DRINK_LINES));
        pushPop('DRINK!', posXRef.current, 24);
      }
      return;
    }

    // Priority 3: Low hunger or thirst -> SAD & BEGGING
    if (treat <= 40) {
      if (needAlertRef.current !== 'beg_food') {
        needAlertRef.current = 'beg_food';
        setSpeechLine(pickRandom(BEG_FOOD_LINES));
        pushPop('Hungry...', posXRef.current, 26);
      }
      return;
    }
    if (thirst <= 40) {
      if (needAlertRef.current !== 'beg_drink') {
        needAlertRef.current = 'beg_drink';
        setSpeechLine(pickRandom(BEG_DRINK_LINES));
        pushPop('Thirsty...', posXRef.current, 26);
      }
      return;
    }

    needAlertRef.current = 'none';
  }, [activity, beginBedtimeSequence, pushPop, setSpeechLine, state.stats, walkToSpot]);

  useEffect(() => {
    return () => {
      clearMotionTimers();
      if (animTimeoutRef.current !== null) window.clearTimeout(animTimeoutRef.current);
      if (blushTimeoutRef.current !== null) window.clearTimeout(blushTimeoutRef.current);
      if (happyTimeoutRef.current !== null) window.clearTimeout(happyTimeoutRef.current);
    };
  }, [clearMotionTimers]);

  const handleFloorClick = useCallback(
    (targetXPercent: number) => {
      // Stop auto-wandering so once she arrives where you called her, she stays put
      resetConsumeState();
      setAutoWander(false);
      setSpeechLine(pickRandom(['Coming over.', 'On my way.', 'Staying right here.']));
      walkToSpot(targetXPercent, 'idle');
    },
    [resetConsumeState, setSpeechLine, walkToSpot]
  );

  const handleZoneTap = useCallback(
    (zone: PlushZone, xPercent = 50, yPercent = 35) => {
      recordZoneInteraction(zone);

      // Play full gentle wake-up sequence when tapped while in bed
      if (activityRef.current === 'sleep') {
        playPatSound(state.soundEnabled);
        beginWakeUpSequence();
        return;
      }

      if (activityRef.current === 'walk') {
        clearMotionTimers();
        resetConsumeState();
        setActivity('idle');
      }

      if (zone === 'cap') {
        playPatSound(state.soundEnabled);
        triggerAnimation('squish', 450);
        pushPop('+Pat', xPercent, yPercent);
      } else if (zone === 'face') {
        playBlushSound(state.soundEnabled);
        triggerAnimation('wobble', 500);
        setBlushActive(true);
        if (blushTimeoutRef.current !== null) {
          window.clearTimeout(blushTimeoutRef.current);
        }
        blushTimeoutRef.current = window.setTimeout(() => {
          setBlushActive(false);
        }, 1800);
        pushPop('Blush', xPercent, yPercent);
      } else if (zone === 'vest') {
        playPatSound(state.soundEnabled);
        triggerAnimation('nod', 400);
        pushPop('Neat!', xPercent, yPercent);
      } else {
        playHopSound(state.soundEnabled);
        triggerAnimation('hop', 540);
        pushPop('Hop!', xPercent, yPercent);
      }
    },
    [
      beginWakeUpSequence,
      clearMotionTimers,
      pushPop,
      recordZoneInteraction,
      resetConsumeState,
      state.soundEnabled,
      triggerAnimation,
    ]
  );

  const handleGiveTreat = useCallback(
    (treat: CareTreat) => {
      giveTreat(treat);
      playTreatSound(state.soundEnabled);
      clearMotionTimers();
      resetConsumeState();
      setBedPhase('none');

      if (treat.id === 'strawberry_milk') {
        setActivity('drink_milk');
        triggerHappy(4800);
        triggerAnimation('hop', 480);
        needAlertRef.current = 'none';
        pushPop('Happy!', posXRef.current, 28);
      } else if (treat.id === 'matcha') {
        setActivity('drink_matcha');
        triggerHappy(4800);
        triggerAnimation('hop', 480);
        needAlertRef.current = 'none';
        pushPop('Happy!', posXRef.current, 28);
      } else if (treat.id === 'melon_bread') {
        setActivity('eat_bread');
        triggerHappy(4800);
        triggerAnimation('hop', 480);
        needAlertRef.current = 'none';
        pushPop('Happy!', posXRef.current, 28);
      } else {
        pushPop(treat.popLabel, CUSHION_X, 34);
        walkToSpot(CUSHION_X, 'sleep', undefined, beginBedtimeSequence);
      }
    },
    [
      beginBedtimeSequence,
      clearMotionTimers,
      giveTreat,
      pushPop,
      resetConsumeState,
      state.soundEnabled,
      triggerAnimation,
      triggerHappy,
      walkToSpot,
    ]
  );

  const handleToggleErrand = useCallback(
    (id: string) => {
      const target = state.errands.find((e) => e.id === id);
      toggleErrand(id);
      if (target && !target.done) {
        playStampSound(state.soundEnabled);
      }
    },
    [state.errands, state.soundEnabled, toggleErrand]
  );

  const handleCompleteShift = useCallback(() => {
    setIsRunning(false);
    recordCompletedShift(shiftLabel, shiftMinutes);
    playShiftCompleteSound(state.soundEnabled);
    setSpeechLine(pickRandom(FOCUS_DONE_LINES));
    triggerAnimation('hop', 540);
    setSecondsLeft(shiftMinutes * 60);
  }, [
    recordCompletedShift,
    setSpeechLine,
    shiftLabel,
    shiftMinutes,
    state.soundEnabled,
    triggerAnimation,
  ]);

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  // Trigger completion when timer reaches zero
  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      handleCompleteShift();
    }
  }, [isRunning, secondsLeft, handleCompleteShift]);

  // Sync ambient audio
  useEffect(() => {
    setAmbientSound(state.ambientSound, state.ambientVolume);
  }, [state.ambientSound, state.ambientVolume]);

  useEffect(() => {
    return () => {
      stopAmbientSound();
    };
  }, []);

  const handleSelectDuration = (minutes: number) => {
    setIsRunning(false);
    setShiftMinutes(minutes);
    setSecondsLeft(minutes * 60);
  };

  const handleToggleRun = () => {
    setIsRunning((prev) => {
      const next = !prev;
      if (next) {
        setSpeechLine(pickRandom(FOCUS_IDLE_LINES));
        if (shiftMinutes === 5) {
          walkToSpot(CUSHION_X, 'sleep', undefined, beginBedtimeSequence);
        }
      } else {
        setSpeechLine('Shift paused. Take a quick stretch.');
      }
      return next;
    });
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(shiftMinutes * 60);
  };

  const handleAmbientChange = (sound: AmbientSound) => {
    setAmbientSoundPref(sound);
  };

  const handlePrimaryTopAction = () => {
    setView('focus');
    if (!isRunning && secondsLeft === shiftMinutes * 60) {
      setIsRunning(true);
      setSpeechLine(pickRandom(FOCUS_IDLE_LINES));
    }
  };

  const handlePolaroidSaved = () => {
    playShutterSound(state.soundEnabled);
    recordPolaroidSaved();
  };

  const unlockedStampMeta = recentStampId
    ? STAMP_DEFINITIONS.find((s) => s.id === recentStampId)
    : null;

  // Derive live visible mood & most urgent need for expressions and shout bubbles
  let urgentNeed: 'food' | 'drink' | null = null;
  if (state.stats.treat <= 40 || state.stats.thirst <= 40) {
    urgentNeed = state.stats.treat <= state.stats.thirst ? 'food' : 'drink';
  }

  let currentMood: PlushMood = 'normal';
  if (happyBoost) {
    currentMood = 'happy';
  } else if (state.stats.treat <= 18 || state.stats.thirst <= 18) {
    currentMood = 'angry';
  } else if (state.stats.treat <= 40 || state.stats.thirst <= 40) {
    currentMood = 'sad';
  } else if (state.stats.energy <= 24) {
    currentMood = 'tired';
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f5f2] text-[#1f1b1a]">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#e5dfd9] bg-[#f7f5f2]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] h-12 md:h-16 px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('desk')}
            className="font-display text-lg font-bold tracking-tight text-[#1f1b1a] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kaai Yuki
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#c82834] text-[#1f1b1a]'
                      : 'border-transparent text-[#675e5b] hover:text-[#1f1b1a]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryTopAction}
              className="min-h-[36px] md:min-h-[40px] rounded-xl bg-[#c82834] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#ad202b] active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer font-mono"
            >
              {isRunning ? formatCompactTime(secondsLeft) : 'Start Shift'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1200px] px-4 sm:px-6 pt-6 sm:pt-8 pb-20 md:pb-14">
        {view === 'desk' && (
          <DeskView
            state={state}
            speechLine={speechLine}
            animation={animation}
            animationKey={animationKey}
            activity={activity}
            bedPhase={bedPhase}
            mood={currentMood}
            urgentNeed={urgentNeed}
            posX={posX}
            facing={facing}
            walkDurationMs={walkDurationMs}
            autoWander={autoWander}
            blushActive={blushActive}
            consumeProgress={consumeProgress}
            carryingEmpty={carryingEmpty}
            binOpen={binOpen}
            binDropItem={binDropItem}
            pops={pops}
            onZoneTap={handleZoneTap}
            onFloorClick={handleFloorClick}
            onStartActivity={startActivity}
            onToggleAutoWander={() => setAutoWander((w) => !w)}
            onGiveTreat={handleGiveTreat}
            onAddErrand={addErrand}
            onToggleErrand={handleToggleErrand}
            onNavigate={setView}
            activeShiftLabel={
              isRunning ? `${formatCompactTime(secondsLeft)} left` : null
            }
          />
        )}

        {view === 'focus' && (
          <FocusView
            state={state}
            speechLine={speechLine}
            animation={animation}
            animationKey={animationKey}
            activity={activity}
            bedPhase={bedPhase}
            mood={currentMood}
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
            onZoneTap={handleZoneTap}
            onFloorClick={handleFloorClick}
            shiftMinutes={shiftMinutes}
            secondsLeft={secondsLeft}
            isRunning={isRunning}
            shiftLabel={shiftLabel}
            onShiftLabelChange={setShiftLabel}
            onSelectDuration={handleSelectDuration}
            onToggleRun={handleToggleRun}
            onResetTimer={handleResetTimer}
            onCompleteEarly={handleCompleteShift}
            onAmbientChange={handleAmbientChange}
            onVolumeChange={setAmbientVolume}
          />
        )}

        {view === 'booth' && (
          <BoothView
            buddyName={state.buddyName}
            polaroidsSaved={state.polaroidsSaved}
            onSaved={handlePolaroidSaved}
          />
        )}

        {view === 'stamps' && (
          <StampsView
            state={state}
            onAddErrand={addErrand}
            onToggleErrand={handleToggleErrand}
            onDeleteErrand={deleteErrand}
            onUpdateName={setBuddyName}
            onToggleSound={setSoundEnabled}
            onResetAll={() => {
              resetAllData();
              clearMotionTimers();
              setIsRunning(false);
              setSecondsLeft(shiftMinutes * 60);
              setActivity('idle');
              setBedPhase('none');
              stopAmbientSound();
            }}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#e5dfd9] py-5">
        <div className="mx-auto max-w-[1200px] px-6 flex items-center justify-between text-xs text-[#675e5b]">
          <span>{state.buddyName} · Saved locally on this device</span>
          <span className="tabular-nums">
            {state.totalPats} pats · {state.shiftHistory.length} shifts · {state.punchCount} stamps
          </span>
        </div>
      </footer>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 border-t border-[#e5dfd9] bg-[#f7f5f2]/95 backdrop-blur-md grid grid-cols-4"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'text-[#c82834]' : 'text-[#675e5b]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {unlockedStampMeta && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 md:bottom-6 right-4 sm:right-6 z-40 rounded-xl border border-[#c82834]/30 bg-[#ffffff] px-4 py-3 shadow-lg flex items-center gap-3"
        >
          <span className="animate-stamp-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#c82834] font-mono text-[10px] font-bold text-[#c82834] bg-[#fcf0f2]">
            {unlockedStampMeta.code}
          </span>
          <div>
            <p className="text-xs font-medium text-[#c82834]">Stamp earned</p>
            <p className="text-sm font-semibold text-[#1f1b1a]">
              {unlockedStampMeta.title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
