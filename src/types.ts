export type AppView = 'desk' | 'focus' | 'booth' | 'stamps';

export type PlushZone = 'cap' | 'face' | 'vest' | 'feet';

export type PlushAnimation = 'none' | 'squish' | 'wobble' | 'hop' | 'nod';

export type PlushActivity =
  | 'idle'
  | 'walk'
  | 'drink_milk'
  | 'drink_matcha'
  | 'eat_bread'
  | 'toss_bin'
  | 'sleep';

export type BedPhase =
  | 'none'
  | 'sit'
  | 'lay'
  | 'cover'
  | 'asleep'
  | 'uncover'
  | 'sit_up'
  | 'stretch'
  | 'stand';

export type PlushMood = 'normal' | 'happy' | 'tired' | 'sad' | 'angry';

export type AmbientSound = 'off' | 'rain' | 'hum' | 'clock';

export interface CareTreat {
  id: 'strawberry_milk' | 'matcha' | 'melon_bread' | 'nap';
  name: string;
  detail: string;
  moodDelta: number;
  energyDelta: number;
  snackDelta: number;
  thirstDelta: number;
  lines: string[];
  popLabel: string;
}

export interface ErrandItem {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
  completedAt?: number;
}

export interface ShiftRecord {
  id: string;
  label: string;
  minutes: number;
  completedAt: number;
}

export interface StampDefinition {
  id: string;
  title: string;
  requirement: string;
  code: string;
}

export interface CompanionStats {
  mood: number;
  energy: number;
  treat: number;
  thirst: number;
}

export interface CompanionState {
  buddyName: string;
  soundEnabled: boolean;
  ambientSound: AmbientSound;
  ambientVolume: number;
  stats: CompanionStats;
  totalPats: number;
  totalTreats: number;
  polaroidsSaved: number;
  unlockedStamps: Record<string, number>;
  errands: ErrandItem[];
  shiftHistory: ShiftRecord[];
  lastInteractionAt: number;
  punchCount: number;
}

export type BoothFrameStyle = 'polaroid' | 'ticket' | 'stamp' | 'checker';
export type BoothFilter = 'original' | 'warm' | 'rose' | 'mono';
export type BoothCornerMark = 'NONE' | 'ON DUTY' | 'ON BREAK' | 'ZZZ' | 'OK' | 'NO TALK';
