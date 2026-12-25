import React, { useEffect, useId, useRef, useState } from 'react';
import { BedPhase, PlushActivity, PlushAnimation, PlushMood, PlushZone } from '../types';
import { Plush2DSprite } from './Plush2DSprite';

export interface FloatingPop {
  id: number;
  label: string;
  xPercent: number;
  yPercent: number;
}

interface FloorRipple {
  id: number;
  xPercent: number;
}

interface PlushStageProps {
  buddyName: string;
  speechLine: string;
  animation: PlushAnimation;
  animationKey: number;
  activity: PlushActivity;
  posX: number;
  facing: 1 | -1;
  walkDurationMs: number;
  blushActive: boolean;
  consumeProgress?: number;
  carryingEmpty?: 'milk' | 'matcha' | null;
  binOpen?: boolean;
  binDropItem?: 'milk' | 'matcha' | null;
  pops: FloatingPop[];
  onZoneTap: (zone: PlushZone, xPercent?: number, yPercent?: number) => void;
  onFloorClick?: (targetXPercent: number) => void;
  subtitle?: string;
  compact?: boolean;
  hideSpeech?: boolean;
  bedPhase?: BedPhase;
  mood?: PlushMood;
  urgentNeed?: 'food' | 'drink' | null;
}

const ACTIVITY_LABELS: Record<PlushActivity, string> = {
  idle: 'Hanging out',
  walk: 'Walking around',
  drink_milk: 'Drinking strawberry milk',
  drink_matcha: 'Sipping warm matcha',
  eat_bread: 'Eating melon bread',
  toss_bin: 'Tossing empty drink',
  sleep: 'Sleeping in bed',
};

const BED_PHASE_LABELS: Partial<Record<BedPhase, string>> = {
  sit: 'Sitting on bed',
  lay: 'Lying down',
  cover: 'Pulling up covers',
  asleep: 'Sleeping in bed',
  uncover: 'Untucking covers',
  sit_up: 'Sitting up',
  stretch: 'Morning stretch',
  stand: 'Getting up',
};

/** Real ticking analog wall clock with glass glint & soft wall shadow */
function WallClock({ isSleeping }: { isSleeping: boolean }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const hours = now.getHours() % 12;
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const hourAngle = hours * 30 + minutes * 0.5;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const secondAngle = seconds * 6;

  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="drop-shadow-[0_4px_5px_rgba(31,27,26,0.16)]"
    >
      <circle
        cx="24"
        cy="24"
        r="20.5"
        fill={isSleeping ? '#e9e2dc' : '#fcfaf8'}
        stroke="#b8202c"
        strokeWidth="3"
      />
      <circle cx="24" cy="24" r="17.2" fill="none" stroke="#ded6ce" strokeWidth="1" />
      <path d="M24 8.5V11.2M24 36.8V39.5M8.5 24H11.2M36.8 24H39.5" stroke="#5e5450" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="24" y1="24" x2="24" y2="15" stroke="#1f1b1a" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${hourAngle} 24 24)`} />
      <line x1="24" y1="24" x2="24" y2="11" stroke="#3c3432" strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${minuteAngle} 24 24)`} />
      <line x1="24" y1="26" x2="24" y2="9.5" stroke="#c82834" strokeWidth="1" strokeLinecap="round" transform={`rotate(${secondAngle} 24 24)`} />
      <circle cx="24" cy="24" r="2.2" fill="#1f1b1a" />
      {/* Glass diagonal sheen */}
      <path d="M12 19 Q18 11 29 10" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" fill="none" />
    </svg>
  );
}

/** Framed miniature postcard print with soft diagonal glass shine */
function WallArtFrame({ isSleeping }: { isSleeping: boolean }) {
  return (
    <svg
      width="56"
      height="46"
      viewBox="0 0 56 46"
      aria-hidden="true"
      className="drop-shadow-[0_4px_5px_rgba(31,27,26,0.14)]"
    >
      <rect x="2" y="2" width="52" height="42" rx="3" fill="#b48557" stroke="#232021" strokeWidth="1.8" />
      <rect x="6" y="6" width="44" height="34" rx="1.5" fill={isSleeping ? '#dce0ea' : '#f7f3ed'} />
      {/* Tiny calm hill & sun illustration */}
      <circle cx="38" cy="15" r="5" fill={isSleeping ? '#f2d985' : '#e53e4a'} opacity="0.88" />
      <path d="M6 34 Q18 20 30 30 Q39 22 50 32 V40 H6 Z" fill={isSleeping ? '#6a7899' : '#79996d'} />
      <path d="M6 37 Q24 28 50 35 V40 H6 Z" fill={isSleeping ? '#4f5d7a' : '#58784e'} />
      {/* Glass reflection */}
      <path d="M10 38 L22 8 H28 L16 38 Z" fill="#ffffff" opacity="0.22" />
    </svg>
  );
}

/** Leafy potted corner plant adding organic balance against the left wall */
function CornerPlant({ compact }: { compact: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 98"
      className={`pointer-events-none absolute bottom-[21%] left-[1.5%] z-[2] ${
        compact ? 'w-[34px] h-[52px] sm:w-[44px] sm:h-[68px]' : 'w-[42px] h-[64px] sm:w-[58px] sm:h-[88px]'
      }`}
    >
      <ellipse cx="32" cy="93" rx="22" ry="4" fill="#3a291b" opacity="0.22" />
      {/* Lush layered leaves */}
      <path d="M32 62 C26 42, 10 34, 6 20 C20 22, 30 36, 32 54 Z" fill="#4f7c42" stroke="#232021" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M32 62 C38 38, 52 32, 58 18 C44 20, 34 36, 32 54 Z" fill="#5e8f4e" stroke="#232021" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M32 56 C24 32, 26 12, 32 4 C38 12, 40 32, 32 56 Z" fill="#70a35f" stroke="#232021" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M32 66 C18 54, 10 56, 8 44 C18 44, 28 50, 32 66 Z" fill="#3f6635" stroke="#232021" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 66 C46 54, 54 56, 56 44 C46 44, 36 50, 32 66 Z" fill="#4f7c42" stroke="#232021" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Subtle leaf midrib sheen */}
      <path d="M32 52 V10" stroke="#9ec98d" strokeWidth="1.2" opacity="0.7" strokeLinecap="round" />
      {/* Warm terracotta ceramic pot */}
      <path d="M16 64 H48 L43 92 C42.5 94, 41 95, 39 95 H25 C23 95, 21.5 94, 21 92 Z" fill="#cf7f5c" stroke="#232021" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 64 H24 L22 92 H20 Z" fill="#a85e3e" opacity="0.35" />
      <rect x="13" y="60" width="38" height="7" rx="3" fill="#dc8e6b" stroke="#232021" strokeWidth="2" />
    </svg>
  );
}

/** Real wooden single bed with wood-grain gradients, beveled headboard, piped mattress & plush pillow */
function BedBack({
  leftPct,
  compact,
}: {
  leftPct: number;
  compact: boolean;
}) {
  const gp = useId().replace(/:/g, '');
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-[21%] -translate-x-1/2 z-[2] ${
        compact ? 'w-[144px] h-[72px] sm:w-[168px] sm:h-[84px]' : 'w-[160px] h-[76px] sm:w-[216px] sm:h-[102px]'
      }`}
      style={{ left: `${leftPct}%` }}
    >
      <svg viewBox="0 0 216 102" className="w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={`${gp}-wood`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d6a97c" />
            <stop offset="55%" stopColor="#bd8e60" />
            <stop offset="100%" stopColor="#946840" />
          </linearGradient>
          <linearGradient id={`${gp}-sheet`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="72%" stopColor="#f5f0ea" />
            <stop offset="100%" stopColor="#dfd5cb" />
          </linearGradient>
          <radialGradient id={`${gp}-pillow`} cx="45%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#f2ece6" />
            <stop offset="100%" stopColor="#dfd6cc" />
          </radialGradient>
        </defs>

        {/* Grounded ambient occlusion shadow beneath bed frame */}
        <ellipse cx="108" cy="96" rx="103" ry="6.5" fill="#3a291b" opacity="0.26" />
        <rect x="18" y="81" width="180" height="12" rx="4" fill="#3a291b" opacity="0.16" />

        {/* Wooden legs */}
        <rect x="10" y="72" width="11" height="24" rx="2.5" fill="#8f643e" stroke="#232021" strokeWidth="2" />
        <rect x="195" y="72" width="11" height="24" rx="2.5" fill="#8f643e" stroke="#232021" strokeWidth="2" />

        {/* Beveled slatted headboard */}
        <path
          d="M6 26 C6 12, 16 6, 26 6 C33 6, 36 12, 36 22 V78 H6 Z"
          fill={`url(#${gp}-wood)`}
          stroke="#232021"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M15 15 V62 M24 14 V62 M30 18 V62" stroke="#855c37" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        <path d="M10 18 C11 12, 18 9, 25 10" stroke="#f0d3b1" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        <circle cx="13" cy="6" r="5" fill="#e2b88b" stroke="#232021" strokeWidth="1.9" />
        <circle cx="11.5" cy="4.5" r="1.4" fill="#fff0dc" opacity="0.85" />

        {/* Footboard */}
        <path
          d="M190 42 C190 36, 196 32, 202 32 C207 32, 210 36, 210 42 V78 H190 Z"
          fill={`url(#${gp}-wood)`}
          stroke="#232021"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="200" cy="31" r="4.5" fill="#e2b88b" stroke="#232021" strokeWidth="1.9" />
        <circle cx="198.6" cy="29.6" r="1.2" fill="#fff0dc" opacity="0.85" />

        {/* Thick plush mattress with piping seam */}
        <rect x="22" y="48" width="174" height="24" rx="7" fill={`url(#${gp}-sheet)`} stroke="#232021" strokeWidth="2.1" />
        <path d="M27 59 H191" stroke="#ddd2c6" strokeWidth="1.6" strokeDasharray="5 3" />

        {/* Soft fluffy pillow with subtle head-dent crease */}
        <path
          d="M28 48 C26 34, 38 29, 56 30 C72 31, 82 36, 81 48 Z"
          fill={`url(#${gp}-pillow)`}
          stroke="#232021"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M36 39 Q54 35 72 40" stroke="#dad0c6" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M40 34 Q54 32 66 34" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" fill="none" />

        {/* Warm wood side rail with grain highlight */}
        <rect x="12" y="68" width="192" height="14" rx="3" fill={`url(#${gp}-wood)`} stroke="#232021" strokeWidth="2.2" />
        <path d="M18 72 H198" stroke="#f0d3b1" strokeWidth="1.5" opacity="0.65" />
        <path d="M34 76 H140 M154 78 H192" stroke="#855c37" strokeWidth="1" opacity="0.45" />
      </svg>
    </div>
  );
}

/** Cozy quilted crimson duvet sliding cleanly over shoes -> legs -> torso -> arms -> hands */
function BedBlanketFront({
  leftPct,
  compact,
  bedPhase,
}: {
  leftPct: number;
  compact: boolean;
  bedPhase: BedPhase;
}) {
  const uid = useId().replace(/:/g, '');
  const clipId = `${uid}-clip`;
  const duvetGrad = `${uid}-duvet`;
  const isOverHer =
    bedPhase === 'cover' || bedPhase === 'asleep' || bedPhase === 'uncover';

  let duvetAnimClass = '';
  let restingTranslateX = 42;
  if (bedPhase === 'sit' || bedPhase === 'lay' || bedPhase === 'sit_up' || bedPhase === 'stretch') {
    restingTranslateX = 106;
  } else if (bedPhase === 'cover') {
    duvetAnimClass = 'animate-duvet-pull-on';
    restingTranslateX = 0;
  } else if (bedPhase === 'asleep') {
    duvetAnimClass = 'animate-duvet-breathe';
    restingTranslateX = 0;
  } else if (bedPhase === 'uncover') {
    duvetAnimClass = 'animate-duvet-pull-off';
    restingTranslateX = 106;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-[21%] -translate-x-1/2 ${
        isOverHer ? 'z-[15]' : 'z-[4]'
      } ${
        compact ? 'w-[144px] h-[72px] sm:w-[168px] sm:h-[84px]' : 'w-[160px] h-[76px] sm:w-[216px] sm:h-[102px]'
      }`}
      style={{ left: `${leftPct}%` }}
    >
      <svg viewBox="0 0 216 102" className="w-full h-full overflow-visible" fill="none">
        <defs>
          <clipPath id={clipId}>
            <rect x="20" y="0" width="175" height="84" rx="2" />
          </clipPath>
          <linearGradient id={duvetGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e3424e" />
            <stop offset="48%" stopColor="#c82834" />
            <stop offset="100%" stopColor="#911620" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <g
            className={duvetAnimClass}
            style={
              duvetAnimClass
                ? undefined
                : {
                    transform: `translateX(${restingTranslateX}px)`,
                    transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }
            }
          >
            {/* Soft folded white cotton top sheet cuff */}
            <path d="M78 36 C82 32, 92 32, 96 36 L96 74 H78 Z" fill="#ffffff" stroke="#232021" strokeWidth="2" strokeLinejoin="round" />
            <path d="M84 36 V71" stroke="#e4dbd2" strokeWidth="1.4" opacity="0.8" />
            {/* Cozy puffed quilted crimson duvet */}
            <path
              d="M90 36 C118 28, 166 28, 194 40 V74 C194 77, 191 78, 187 78 H90 C88 78, 87 76, 87 73 Z"
              fill={`url(#${duvetGrad})`}
              stroke="#232021"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Soft puffed top-ridge sheen & quilted stitching */}
            <path d="M98 35 C124 30, 158 31, 184 39" stroke="#f79aa3" strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
            <path d="M114 34 L112 75 M144 33 L143 75 M172 36 L172 75" stroke="#85131d" strokeWidth="1.8" opacity="0.45" />
            <path d="M96 52 H190" stroke="#f5b5be" strokeWidth="2" opacity="0.6" strokeDasharray="6 3" />

            {/* Red mittens gripping top sheet ONLY while pulling covers up */}
            {bedPhase === 'cover' && (
              <g className="animate-cover-hands">
                <ellipse cx="83" cy="36" rx="6.5" ry="5.5" fill="#d62834" stroke="#232021" strokeWidth="1.9" />
                <ellipse cx="83" cy="64" rx="6.5" ry="5.5" fill="#d62834" stroke="#232021" strokeWidth="1.9" />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}

/** Realistic Oak Study Desk & Tufted Crimson Chair with Warm Glowing Lamp */
function DeskAndChair({
  compact,
  isSleeping,
}: {
  compact: boolean;
  isSleeping: boolean;
}) {
  const gp = useId().replace(/:/g, '');
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[21%] right-[12%] sm:right-[13%] z-[3] flex items-end gap-2"
    >
      {/* Matching Wooden Chair with Tufted Crimson Cushion */}
      <svg
        viewBox="0 0 52 78"
        fill="none"
        className={`-mr-4 ${
          compact ? 'w-[34px] h-[52px] sm:w-[42px] sm:h-[64px]' : 'w-[38px] h-[58px] sm:w-[52px] sm:h-[78px]'
        }`}
      >
        <defs>
          <linearGradient id={`${gp}-chwood`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d6a97c" />
            <stop offset="100%" stopColor="#946840" />
          </linearGradient>
        </defs>
        <ellipse cx="26" cy="74" rx="20" ry="4" fill="#3a291b" opacity="0.22" />
        <rect x="7" y="10" width="6" height="64" rx="2" fill="#8f643e" stroke="#232021" strokeWidth="2" />
        <rect x="9" y="12" width="32" height="18" rx="4" fill={`url(#${gp}-chwood)`} stroke="#232021" strokeWidth="2" />
        <path d="M15 18 H35" stroke="#855c37" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        <rect x="38" y="46" width="6" height="28" rx="2" fill="#8f643e" stroke="#232021" strokeWidth="2" />
        <rect x="6" y="40" width="40" height="9" rx="4" fill="#c82834" stroke="#232021" strokeWidth="2" />
        <path d="M12 43 H38" stroke="#f79ca8" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        <rect x="7" y="47" width="38" height="6" rx="2" fill={`url(#${gp}-chwood)`} stroke="#232021" strokeWidth="1.8" />
      </svg>

      {/* Cozy Oak Desk with Glowing Brass Lamp, Open Notebook & Pencils */}
      <svg
        viewBox="0 0 148 122"
        fill="none"
        className={`overflow-visible ${
          compact ? 'w-[96px] h-[80px] sm:w-[116px] sm:h-[98px]' : 'w-[106px] h-[88px] sm:w-[148px] sm:h-[122px]'
        }`}
      >
        <defs>
          <linearGradient id={`${gp}-dkwood`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e3bc91" />
            <stop offset="55%" stopColor="#c99b6d" />
            <stop offset="100%" stopColor="#9c7046" />
          </linearGradient>
          <radialGradient id={`${gp}-lampglow`} cx="50%" cy="10%" r="85%">
            <stop offset="0%" stopColor="#fff3b0" stopOpacity={isSleeping ? '0.62' : '0.45'} />
            <stop offset="100%" stopColor="#fff3b0" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="74" cy="118" rx="68" ry="5.5" fill="#3a291b" opacity="0.24" />
        {/* Under-desk shadow */}
        <rect x="18" y="75" width="74" height="39" fill="#3a291b" opacity="0.09" />

        {/* Radiant warm lamp cone (glows extra cozy at night!) */}
        <path d="M28 24 L2 64 H62 Z" fill={`url(#${gp}-lampglow)`} />
        {isSleeping && (
          <circle cx="30" cy="30" r="34" fill="#ffe680" opacity="0.14" />
        )}

        {/* Articulated Desk Lamp */}
        <rect x="14" y="51" width="24" height="5" rx="2.5" fill="#232021" />
        <path d="M24 51 L19 34 L30 22" stroke="#232021" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="19.5" cy="34" r="2.2" fill="#e5b94c" />
        <path d="M20 26 L36 16 L44 26 L26 30 Z" fill="#c82834" stroke="#232021" strokeWidth="2" strokeLinejoin="round" />
        <path d="M25 22 L35 17.5" stroke="#f79ca8" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        <circle cx="32" cy="27.5" r="3.4" fill="#fff9c8" />

        {/* Open lined notebook with bookmark ribbon */}
        <rect x="52" y="49" width="42" height="7" rx="1.5" fill="#ffffff" stroke="#232021" strokeWidth="1.7" />
        <rect x="56" y="44" width="34" height="6" rx="1.5" fill="#fcf0f2" stroke="#232021" strokeWidth="1.7" />
        <path d="M62 47 H78" stroke="#c82834" strokeWidth="1.1" opacity="0.6" />
        <path d="M84 44 V53" stroke="#c82834" strokeWidth="2" />

        {/* Red glazed pencil cup with sharpened colored pencils */}
        <path d="M116 42 L113 27" stroke="#f2c94c" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="112.8" cy="26.5" r="1.2" fill="#232021" />
        <path d="M122 42 L124 25" stroke="#3b82a6" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M127 42 L131 29" stroke="#f29aa6" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="112" y="38" width="18" height="18" rx="3" fill="#c82834" stroke="#232021" strokeWidth="2" />
        <path d="M115 41 V52" stroke="#f79ca8" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />

        {/* Desk legs & wood-grain side drawers */}
        <rect x="10" y="64" width="9" height="54" rx="2" fill="#8f643e" stroke="#232021" strokeWidth="2" />
        <rect x="129" y="64" width="9" height="54" rx="2" fill="#8f643e" stroke="#232021" strokeWidth="2" />

        <rect x="92" y="64" width="44" height="36" rx="2" fill="#a87b52" stroke="#232021" strokeWidth="2" />
        <rect x="96" y="68" width="36" height="12" rx="2" fill={`url(#${gp}-dkwood)`} stroke="#232021" strokeWidth="1.6" />
        <rect x="96" y="83" width="36" height="13" rx="2" fill={`url(#${gp}-dkwood)`} stroke="#232021" strokeWidth="1.6" />
        <circle cx="114" cy="74" r="2.3" fill="#f2c94c" stroke="#232021" strokeWidth="1.1" />
        <circle cx="114" cy="89.5" r="2.3" fill="#f2c94c" stroke="#232021" strokeWidth="1.1" />

        <rect x="16" y="64" width="76" height="11" fill="#a87b52" stroke="#232021" strokeWidth="1.9" />
        {/* Beveled oak desktop */}
        <rect x="4" y="55" width="140" height="11" rx="3.5" fill={`url(#${gp}-dkwood)`} stroke="#232021" strokeWidth="2.2" />
        <path d="M10 58.5 H138" stroke="#f7e2c7" strokeWidth="1.8" strokeLinecap="round" opacity="0.78" />
      </svg>
    </div>
  );
}

/** Realistic cream & crimson pedal trash bin with inner shadow & metallic rim */
function TrashBin({
  open,
  dropItem,
  compact,
}: {
  open: boolean;
  dropItem: 'milk' | 'matcha' | null;
  compact: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[21%] right-[2.5%] z-[4] flex flex-col items-center"
      style={{ width: compact ? '40px' : '48px' }}
    >
      {dropItem && (
        <div className="animate-toss-into-bin absolute -top-4 left-0 z-20">
          {dropItem === 'milk' ? (
            <svg width="24" height="30" viewBox="0 0 24 30" fill="none">
              <path d="M12 7L16 1" stroke="#c82834" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M3 10L12 4L21 10Z" fill="#f29aa6" stroke="#232021" strokeWidth="1.8" />
              <rect x="3" y="10" width="18" height="18" rx="2" fill="#ffffff" stroke="#232021" strokeWidth="1.8" />
              <rect x="6" y="13" width="12" height="12" rx="1" fill="#efeae4" />
            </svg>
          ) : (
            <svg width="24" height="22" viewBox="0 0 24 22" fill="none">
              <path d="M2 4H18V14C18 17.5 15 20 11.5 20H8.5C5 20 2 17.5 2 14V4Z" fill="#f8f6f2" stroke="#232021" strokeWidth="1.8" />
              <path d="M18 8H20.5C21.8 8 22.8 9 22.8 10.5C22.8 12 21.8 13 20.5 13H18" stroke="#232021" strokeWidth="1.8" />
              <path d="M3 14H17" stroke="#c82834" strokeWidth="1.6" />
            </svg>
          )}
        </div>
      )}

      <svg
        width={compact ? 38 : 46}
        height={compact ? 50 : 60}
        viewBox="0 0 52 68"
        fill="none"
        className="overflow-visible"
      >
        <ellipse cx="26" cy="64" rx="17" ry="3.5" fill="#3a291b" opacity="0.22" />
        {/* Dark bin opening cavity visible when lid lifts */}
        {open && <ellipse cx="26" cy="18" rx="16" ry="3.2" fill="#2e2624" />}

        <g
          style={{
            transformOrigin: '44px 16px',
            transform: open ? 'rotate(66deg)' : 'rotate(0deg)',
            transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <rect x="6" y="10" width="40" height="7" rx="3.5" fill="#c82834" stroke="#232021" strokeWidth="2" />
          <path d="M12 12.5 H38" stroke="#f79ca8" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
          <path d="M20 10C20 6, 32 6, 32 10" stroke="#232021" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>

        <path
          d="M9 18H43L40 61C39.8 63 38.2 64.5 36.2 64.5H15.8C13.8 64.5 12.2 63 12 61L9 18Z"
          fill="#fbf8f4"
          stroke="#232021"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Cylindrical highlight & side shade */}
        <path d="M13 20 L15.5 62 H20 L18 20 Z" fill="#ffffff" opacity="0.8" />
        <path d="M35 20 L33 62 H39 L42 20 Z" fill="#dfd7ce" opacity="0.55" />
        <path d="M10.4 30H41.6L41 36H11Z" fill="#f5d4d9" />
        <path d="M20 42V55M26 42V55M32 42V55" stroke="#ccc1b6" strokeWidth="1.8" strokeLinecap="round" />
        {/* Tiny chrome foot pedal */}
        <rect x="20" y="61" width="12" height="5" rx="2" fill="#c82834" stroke="#232021" strokeWidth="1.6" />
      </svg>
    </div>
  );
}

export function PlushStage({
  buddyName,
  speechLine,
  animation,
  animationKey,
  activity,
  posX,
  facing,
  walkDurationMs,
  blushActive,
  consumeProgress = 0,
  carryingEmpty = null,
  binOpen = false,
  binDropItem = null,
  pops,
  onZoneTap,
  onFloorClick,
  subtitle,
  compact = false,
  hideSpeech = false,
  bedPhase = 'none',
  mood = 'normal',
  urgentNeed = null,
}: PlushStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [ripple, setRipple] = useState<FloorRipple | null>(null);
  const [safeBounds, setSafeBounds] = useState<{ min: number; max: number }>({
    min: 24,
    max: 76,
  });

  const spriteWidthPx = compact ? 176 : 226;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateBounds = () => {
      const stageW = el.getBoundingClientRect().width;
      if (stageW <= 0) return;
      const halfVisiblePx = spriteWidthPx * 0.44 + 14;
      const min = Math.min(48, Math.max(20, (halfVisiblePx / stageW) * 100));
      const max = Math.max(52, 100 - min);
      setSafeBounds({ min, max });
    };

    updateBounds();
    const ro = new ResizeObserver(updateBounds);
    ro.observe(el);
    return () => ro.disconnect();
  }, [spriteWidthPx]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onFloorClick) return;
    if ((e.target as HTMLElement).closest('button')) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const rawPct = ((e.clientX - rect.left) / rect.width) * 100;
    const clampedPct = Math.max(safeBounds.min, Math.min(safeBounds.max, rawPct));
    onFloorClick(clampedPct);

    const id = Date.now();
    setRipple({ id, xPercent: clampedPct });
    window.setTimeout(() => {
      setRipple((curr) => (curr?.id === id ? null : curr));
    }, 540);
  };

  const handleZoneClick = (
    zone: PlushZone,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    const stageEl = e.currentTarget.closest('[data-plush-stage="true"]');
    if (stageEl) {
      const rect = stageEl.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
      onZoneTap(zone, xPercent, yPercent);
    } else {
      onZoneTap(zone);
    }
  };

  const effectiveBedPhase: BedPhase =
    bedPhase !== 'none'
      ? bedPhase
      : activity === 'sleep'
        ? 'asleep'
        : 'none';
  const isOnBed =
    effectiveBedPhase === 'sit' ||
    effectiveBedPhase === 'lay' ||
    effectiveBedPhase === 'cover' ||
    effectiveBedPhase === 'asleep' ||
    effectiveBedPhase === 'uncover' ||
    effectiveBedPhase === 'sit_up' ||
    effectiveBedPhase === 'stretch';
  const isLyingFlat =
    effectiveBedPhase === 'lay' ||
    effectiveBedPhase === 'cover' ||
    effectiveBedPhase === 'asleep' ||
    effectiveBedPhase === 'uncover';
  const isAsleep = effectiveBedPhase === 'asleep' && animation === 'none';
  const isSleeping =
    (effectiveBedPhase === 'cover' || effectiveBedPhase === 'asleep') &&
    animation === 'none';
  const isWalking = activity === 'walk' && animation === 'none';
  const shouldFlip = isWalking && facing === -1 && !carryingEmpty;
  const bedCenterPct = Math.max(safeBounds.min, 32);

  let activeAnimClass = 'animate-plush-idle';
  let bodyTransformStyle: React.CSSProperties = {
    transformOrigin: isLyingFlat ? '50% 62%' : '50% 98%',
    transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
  };

  if (animation !== 'none') {
    activeAnimClass = `animate-plush-${animation}`;
  } else if (effectiveBedPhase === 'asleep') {
    activeAnimClass = 'animate-plush-sleep';
    bodyTransformStyle = { transformOrigin: '50% 62%' };
  } else if (effectiveBedPhase === 'stretch') {
    activeAnimClass = 'animate-plush-stretch';
    bodyTransformStyle = { transformOrigin: '50% 62%' };
  } else if (effectiveBedPhase === 'lay' || effectiveBedPhase === 'cover' || effectiveBedPhase === 'uncover') {
    activeAnimClass = '';
    bodyTransformStyle = {
      transformOrigin: '50% 62%',
      transform: 'translateY(19%) rotate(-88deg) scale(0.8, 0.8)',
      transition: 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
  } else if (effectiveBedPhase === 'sit' || effectiveBedPhase === 'sit_up') {
    activeAnimClass = '';
    bodyTransformStyle = {
      transformOrigin: '50% 62%',
      transform: 'translateY(10%) rotate(0deg) scale(0.84, 0.84)',
      transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
  } else if (effectiveBedPhase === 'stand') {
    activeAnimClass = '';
    bodyTransformStyle = {
      transformOrigin: '50% 98%',
      transform: 'translateY(0%) rotate(0deg) scale(1, 1)',
      transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
  } else if (activity === 'walk') {
    activeAnimClass = 'animate-plush-waddle';
  } else if (activity === 'drink_milk' || activity === 'drink_matcha') {
    activeAnimClass = 'animate-plush-drink';
  } else if (activity === 'eat_bread') {
    activeAnimClass = 'animate-plush-eat';
  } else if (activity === 'toss_bin') {
    activeAnimClass = 'animate-plush-nod';
  } else if (mood === 'angry') {
    activeAnimClass = 'animate-plush-scream';
  } else if (mood === 'sad') {
    activeAnimClass = 'animate-plush-sad';
  }

  let statusLabel =
    effectiveBedPhase !== 'none'
      ? BED_PHASE_LABELS[effectiveBedPhase] ?? ACTIVITY_LABELS[activity]
      : ACTIVITY_LABELS[activity];

  if (effectiveBedPhase === 'none' && activity !== 'drink_milk' && activity !== 'drink_matcha' && activity !== 'eat_bread') {
    if (mood === 'angry') {
      statusLabel = urgentNeed === 'drink' ? 'Yelling for a drink!' : 'Screaming for food!';
    } else if (mood === 'sad') {
      statusLabel = urgentNeed === 'drink' ? 'Thirsty · Begging' : 'Hungry · Begging';
    } else if (mood === 'tired') {
      statusLabel = 'Tired · Sleepy';
    } else if (mood === 'happy') {
      statusLabel = 'Happy!';
    }
  }

  const speechBoxClasses =
    mood === 'angry' && effectiveBedPhase === 'none'
      ? 'border-[#c82834] bg-[#fcf0f2] text-[#8f1822] font-semibold'
      : mood === 'sad' && effectiveBedPhase === 'none'
        ? 'border-[#d9a21b]/60 bg-[#fcf9ee] text-[#1f1b1a]'
        : mood === 'happy' && effectiveBedPhase === 'none'
          ? 'border-[#f29aa6] bg-[#fff8f9] text-[#1f1b1a]'
          : 'border-[#e5dfd9] bg-[#ffffff] text-[#1f1b1a]';

  const isUrgentScreaming =
    !isOnBed &&
    mood === 'angry' &&
    activity !== 'drink_milk' &&
    activity !== 'drink_matcha' &&
    activity !== 'eat_bread';

  return (
    <div className="flex flex-col h-full">
      {!hideSpeech && (
        <div className="mb-3.5 flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-display text-lg font-semibold text-[#1f1b1a] tracking-tight">
              {buddyName}
            </span>
            <span
              className={`text-xs tabular-nums whitespace-nowrap ${
                mood === 'angry' && effectiveBedPhase === 'none'
                  ? 'text-[#c82834] font-semibold'
                  : mood === 'sad' && effectiveBedPhase === 'none'
                    ? 'text-[#a8790f] font-medium'
                    : 'text-[#675e5b]'
              }`}
            >
              {subtitle ? `${statusLabel} · ${subtitle}` : statusLabel}
            </span>
          </div>
          <div className={`rounded-xl border px-4 py-3 text-[15px] leading-relaxed transition-colors ${speechBoxClasses}`}>
            “{speechLine}”
          </div>
        </div>
      )}

      {/* Living Cozy 2D Bedroom Diorama */}
      <div
        ref={stageRef}
        data-plush-stage="true"
        onClick={handleStageClick}
        className={`relative w-full overflow-hidden rounded-2xl border border-[#e0d6cb] shadow-[inset_0_2px_18px_rgba(68,48,32,0.08)] select-none ${
          onFloorClick ? 'cursor-pointer' : ''
        } ${compact ? 'h-[320px]' : 'h-[400px] sm:h-[440px]'}`}
        style={{
          background: isSleeping
            ? 'linear-gradient(180deg, #c9c3c8 0%, #dcd4ce 73%, #baa996 73%, #9e8a75 100%)'
            : mood === 'tired'
              ? 'linear-gradient(180deg, #efe7de 0%, #e7dcd0 73%, #d4be9f 73%, #c1a888 100%)'
              : 'linear-gradient(180deg, #f8f4ee 0%, #efe7dc 73%, #e0ceb5 73%, #c9b092 100%)',
          transition: 'background 650ms ease',
        }}
      >
        {/* Soft upper-wall & corner ambient occlusion shading */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 32% 24%, rgba(255,250,240,0.38) 0%, transparent 56%), linear-gradient(90deg, rgba(66,48,32,0.08) 0%, transparent 10%, transparent 90%, rgba(66,48,32,0.09) 100%), linear-gradient(180deg, rgba(66,48,32,0.07) 0%, transparent 10%)',
          }}
        />

        {/* Bunting pennants gently draped across upper-left wall */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 40"
          className="pointer-events-none absolute top-0 left-0 w-[52%] max-w-[260px] opacity-90 drop-shadow-[0_2px_2px_rgba(31,27,26,0.08)]"
        >
          <path d="M-4 6 Q105 32 224 4" stroke="#8b7d72" strokeWidth="1.5" fill="none" />
          <path d="M18 11 L30 28 L42 15 Z" fill="#c82834" />
          <path d="M54 17 L64 33 L76 19 Z" fill="#f29aa6" />
          <path d="M90 20 L100 36 L112 20 Z" fill="#f2c94c" />
          <path d="M126 19 L136 34 L148 17 Z" fill="#ffffff" stroke="#d9cfc5" strokeWidth="1" />
          <path d="M162 14 L174 29 L184 11 Z" fill="#c82834" />
        </svg>

        {/* Paned Arch Window with live sky, glowing moon/stars or drifting clouds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[11%] top-[14%] rounded-t-[44px] rounded-b-md border-[5px] border-[#fcfaf8] shadow-[0_8px_18px_rgba(31,27,26,0.14)] overflow-hidden"
          style={{ width: compact ? '90px' : '114px', height: compact ? '106px' : '140px' }}
        >
          <div
            className="absolute inset-0 transition-colors duration-700"
            style={{
              background: isSleeping
                ? 'linear-gradient(180deg, #1d243b 0%, #394466 100%)'
                : mood === 'tired'
                  ? 'linear-gradient(180deg, #f2b591 0%, #fbe2ba 100%)'
                  : 'linear-gradient(180deg, #9ed0f5 0%, #e7f4fc 100%)',
            }}
          />
          {isSleeping ? (
            <svg viewBox="0 0 100 120" className="absolute inset-0 w-full h-full">
              <circle cx="66" cy="34" r="22" fill="#f9e69e" opacity="0.18" />
              <path d="M66 24 A14 14 0 1 0 78 44 A11 11 0 1 1 66 24 Z" fill="#fff0ad" />
              <circle cx="28" cy="30" r="2" fill="#ffffff" className="animate-star-twinkle" />
              <circle cx="42" cy="48" r="1.5" fill="#ffffff" className="animate-star-twinkle" style={{ animationDelay: '700ms' }} />
              <circle cx="72" cy="68" r="1.8" fill="#ffffff" className="animate-star-twinkle" style={{ animationDelay: '1300ms' }} />
              <circle cx="22" cy="70" r="1.3" fill="#ffffff" className="animate-star-twinkle" style={{ animationDelay: '1900ms' }} />
            </svg>
          ) : (
            <svg viewBox="0 0 100 120" className="absolute inset-0 w-full h-full">
              <g className="animate-cloud-drift">
                <ellipse cx="42" cy="42" rx="18" ry="8" fill="#ffffff" opacity="0.94" />
                <circle cx="34" cy="37" r="8" fill="#ffffff" opacity="0.94" />
                <circle cx="48" cy="35" r="9.5" fill="#ffffff" opacity="0.94" />
              </g>
              <g className="animate-cloud-drift" style={{ animationDelay: '-4s' }}>
                <ellipse cx="70" cy="76" rx="15" ry="6.5" fill="#ffffff" opacity="0.86" />
                <circle cx="65" cy="71" r="6.5" fill="#ffffff" opacity="0.86" />
              </g>
            </svg>
          )}
          <div className="absolute inset-y-0 left-1/2 w-[3.5px] -translate-x-1/2 bg-[#fcfaf8]" />
          <div className="absolute inset-x-0 top-[56%] h-[3.5px] bg-[#fcfaf8]" />
          <div className="absolute inset-x-0 bottom-0 h-[9px] bg-[#d8c4ab] border-t border-[#bfa588]" />
        </div>

        {/* Soft swaying sheer cream curtains flanking the window */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 156"
          className="pointer-events-none absolute left-[8.5%] top-[13%] opacity-90"
          style={{ width: compact ? '114px' : '142px', height: compact ? '118px' : '152px' }}
        >
          <rect x="2" y="2" width="136" height="4" rx="2" fill="#9c734b" stroke="#232021" strokeWidth="1.2" />
          <g className="animate-curtain-sway">
            <path d="M6 6 H30 Q22 76 16 146 H4 Q10 76 6 6 Z" fill="#fcfaf6" stroke="#d8cec2" strokeWidth="1.3" opacity="0.88" />
          </g>
          <g className="animate-curtain-sway" style={{ animationDelay: '-2.2s' }}>
            <path d="M110 6 H134 Q130 76 136 146 H124 Q118 76 110 6 Z" fill="#fcfaf6" stroke="#d8cec2" strokeWidth="1.3" opacity="0.88" />
          </g>
        </svg>

        {/* Volumetric afternoon sunbeam (or cool moonbeam at night) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: isSleeping ? 0.25 : 1,
            background: isSleeping
              ? 'linear-gradient(116deg, transparent 9%, rgba(185,205,255,0.22) 9%, rgba(185,205,255,0.22) 28%, transparent 28%)'
              : 'linear-gradient(116deg, transparent 9%, rgba(255,249,232,0.44) 9%, rgba(255,249,232,0.44) 31%, transparent 31%)',
          }}
        />

        {/* Floating golden dust motes lazily drifting inside the sunbeam */}
        {!isSleeping && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="animate-mote-float absolute left-[18%] top-[36%] h-1.5 w-1.5 rounded-full bg-[#fffbe6]" style={{ animationDelay: '0s' }} />
            <span className="animate-mote-float absolute left-[24%] top-[48%] h-1 w-1 rounded-full bg-[#fffbe6]" style={{ animationDelay: '1.8s' }} />
            <span className="animate-mote-float absolute left-[31%] top-[40%] h-1.5 w-1.5 rounded-full bg-[#fffbe6]" style={{ animationDelay: '3.2s' }} />
            <span className="animate-mote-float absolute left-[22%] top-[58%] h-1 w-1 rounded-full bg-[#fffbe6]" style={{ animationDelay: '4.7s' }} />
          </div>
        )}

        {/* Real Ticking Analog Wall Clock + Framed Postcard Art */}
        <div className="pointer-events-none absolute left-[52%] top-[8.5%] -translate-x-1/2 hidden sm:flex flex-col items-center gap-4">
          <WallClock isSleeping={isSleeping} />
          <WallArtFrame isSleeping={isSleeping} />
        </div>

        {/* Floating Oak Wall Shelf above desk with brass brackets & cast shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[10%] top-[24%] flex flex-col items-end"
          style={{ width: compact ? '106px' : '144px' }}
        >
          <div className="flex items-end gap-1.5 pr-3 mb-[-1px]">
            <div className="flex items-end gap-[2px]">
              <span className="block w-3 h-8 rounded-[2px] bg-[#c82834] border border-[#232021]/75 shadow-[inset_-2px_0_0_rgba(0,0,0,0.16)]" />
              <span className="block w-2.5 h-6 rounded-[2px] bg-[#f2c94c] border border-[#232021]/75" />
              <span className="block w-3 h-9 rounded-[2px] bg-[#2a2525] border border-[#232021]" />
            </div>
            <div className="relative w-6 h-7 rounded-md bg-[#ffffff] border border-[#232021]/75 flex flex-col items-center">
              <div className="w-5 h-1.5 rounded-t-sm bg-[#c82834] -mt-1 border border-[#232021]/75" />
              <div className="w-4 h-2 bg-[#f5d4d9] mt-1.5" />
            </div>
            <div className="relative flex flex-col items-center">
              <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
                <path d="M10 15V6" stroke="#4f7c42" strokeWidth="1.8" strokeLinecap="round" />
                <ellipse cx="6.5" cy="7" rx="4" ry="2.2" transform="rotate(-28 6.5 7)" fill="#6b9a59" />
                <ellipse cx="13.5" cy="7.5" rx="4" ry="2.2" transform="rotate(26 13.5 7.5)" fill="#7dad69" />
              </svg>
              <div className="w-5 h-4 rounded-b-sm bg-[#cf7f5c] border border-[#232021]/70 -mt-1" />
            </div>
          </div>
          <div className="w-full h-3 rounded-sm bg-gradient-to-b from-[#d8b186] to-[#b5875b] border border-[#8f643e]/75 shadow-[0_6px_8px_rgba(68,48,32,0.18)]" />
          <div className="w-full flex justify-between px-4">
            <span className="block w-1.5 h-3 bg-[#c99b3a] rounded-b-sm opacity-85" />
            <span className="block w-1.5 h-3 bg-[#c99b3a] rounded-b-sm opacity-85" />
          </div>
        </div>

        {/* Crisp Baseboard with ambient wall-to-floor shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[71%] h-[2.5%] bg-[#fcfaf8]/90 border-t border-b border-[#d4c7b8] shadow-[0_2px_6px_rgba(58,41,27,0.16)]"
        />

        {/* Hardwood Floorboards with staggered wood plank seams & soft grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[27%] opacity-50"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 17px, rgba(110, 78, 48, 0.2) 18px), repeating-linear-gradient(90deg, transparent, transparent 84px, rgba(110, 78, 48, 0.1) 85px)',
          }}
        />

        {/* Projected slanted sunlight / moonlight patch cast across the floor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[3%] left-[20%] h-[19%] w-[24%] transition-opacity duration-700"
          style={{
            transform: 'skewX(-32deg)',
            background: isSleeping
              ? 'rgba(180,202,255,0.14)'
              : 'rgba(255,250,235,0.34)',
            borderRadius: '4px',
          }}
        />

        {/* Braided Woven Oval Rug with fringe & stitch rings in foreground */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[4%] left-[52%] -translate-x-1/2 z-[5] rounded-[999px] bg-[#fbf7f0] border-2 border-[#decfbe] shadow-[0_3px_8px_rgba(88,65,44,0.18)] flex items-center justify-center"
          style={{
            width: compact ? '180px' : '262px',
            height: compact ? '34px' : '44px',
          }}
        >
          <div className="w-[88%] h-[76%] rounded-[999px] border border-dashed border-[#c82834]/30 flex items-center justify-center">
            <div className="w-[74%] h-[62%] rounded-[999px] border border-[#e3d4c2]" />
          </div>
          {/* Tiny woven tassels on both sides */}
          <span className="absolute -left-1.5 h-3 w-1.5 rounded-full bg-[#e3d4c2]" />
          <span className="absolute -right-1.5 h-3 w-1.5 rounded-full bg-[#e3d4c2]" />
        </div>

        {/* Left corner potted leafy plant */}
        <CornerPlant compact={compact} />

        {/* Real Wooden Bed (back layer) */}
        <BedBack leftPct={bedCenterPct} compact={compact} />

        {/* Cozy Oak Study Desk & Matching Crimson Chair */}
        <DeskAndChair compact={compact} isSleeping={isSleeping} />

        {/* Detailed Cream & Crimson Pedal Trash Bin */}
        <TrashBin open={binOpen} dropItem={binDropItem} compact={compact} />

        {/* Floor click destination ripple */}
        {ripple && (
          <span
            aria-hidden="true"
            className="animate-floor-ripple pointer-events-none absolute bottom-[5.5%] z-[6] h-7 w-20 rounded-full border-2 border-[#c82834]/60"
            style={{ left: `${ripple.xPercent}%` }}
          />
        )}

        {/* Moving character anchor (grounded on floor/rug in front of furniture; climbs onto bed for sleep sequence) */}
        <div
          className="absolute z-[10] flex flex-col items-center"
          style={{
            left: `${Math.max(safeBounds.min, Math.min(safeBounds.max, isOnBed ? bedCenterPct : posX))}%`,
            bottom: isOnBed ? '21%' : '6.5%',
            transform: 'translateX(-50%)',
            transition: `left ${walkDurationMs}ms cubic-bezier(0.25, 0.46, 0.45, 0.94), bottom 360ms cubic-bezier(0.22, 1, 0.36, 1)`,
            width: `${spriteWidthPx}px`,
            height: compact ? '224px' : '288px',
          }}
        >
          {/* Angry shout callout above her head */}
          {isUrgentScreaming && (
            <div
              aria-hidden="true"
              className="animate-anger-pulse pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-30 rounded-lg border-2 border-[#c82834] bg-[#fcf0f2] px-2.5 py-0.5 font-display text-xs font-bold tracking-tight text-[#c82834] whitespace-nowrap shadow-sm"
            >
              {urgentNeed === 'drink' ? 'DRINK!' : 'FEED ME!'}
            </div>
          )}

          {/* Soft begging cue above her head */}
          {!isOnBed && mood === 'sad' && activity !== 'drink_milk' && activity !== 'drink_matcha' && activity !== 'eat_bread' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-30 rounded-lg border border-[#d9a21b]/60 bg-[#fcf9ee]/95 px-2 py-0.5 text-[11px] font-medium text-[#8a610c] whitespace-nowrap"
            >
              {urgentNeed === 'drink' ? 'Thirsty...' : 'Hungry...'}
            </div>
          )}

          {/* Upright floating Zzz ONLY once fully asleep */}
          {isAsleep && (
            <div aria-hidden="true" className="pointer-events-none absolute left-[12%] bottom-[42%] z-30">
              <span className="animate-zzz-float font-display font-bold text-[#c82834] text-xl absolute left-0 top-0" style={{ animationDelay: '0ms' }}>
                Z
              </span>
              <span className="animate-zzz-float font-display font-bold text-[#675e5b] text-base absolute left-4 top-2" style={{ animationDelay: '850ms' }}>
                z
              </span>
              <span className="animate-zzz-float font-display font-bold text-[#1f1b1a] text-sm absolute left-2 top-4" style={{ animationDelay: '1700ms' }}>
                z
              </span>
            </div>
          )}

          {/* Soft grounded contact shadow sitting right beneath her sneaker soles */}
          {!isOnBed && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -bottom-1 left-1/2 h-3.5 rounded-full bg-[#3a291b]/32 transition-all duration-300 ${
                isWalking ? 'animate-shadow-waddle' : ''
              }`}
              style={{
                width: '54%',
                transform: 'translateX(-50%)',
                opacity: 0.32,
                filter: 'blur(3px)',
              }}
            />
          )}

          {/* Horizontal facing wrapper */}
          <div
            className="relative w-full h-full flex items-end justify-center"
            style={{
              transform: shouldFlip ? 'scaleX(-1)' : 'scaleX(1)',
              transition: 'transform 180ms ease',
            }}
          >
            {/* Expressive body motion wrapper */}
            <div
              key={`${animationKey}-${isOnBed ? (effectiveBedPhase === 'asleep' ? 'bed-asleep' : effectiveBedPhase === 'stretch' ? 'bed-stretch' : 'bed-pose') : isWalking ? 'w' : activity}`}
              className={`relative w-full h-full flex items-end justify-center ${activeAnimClass}`}
              style={bodyTransformStyle}
            >
              <Plush2DSprite
                activity={activity}
                animation={animation}
                blushActive={blushActive}
                consumeProgress={consumeProgress}
                carryingEmpty={carryingEmpty}
                bedPhase={effectiveBedPhase}
                mood={mood}
              />

              {/* Interactive tap zones */}
              <button
                type="button"
                onClick={(e) => handleZoneClick('cap', e)}
                aria-label={`Pat ${buddyName}'s red cap`}
                title="Pat cap"
                className="absolute left-[14%] right-[14%] top-[2%] h-[23%] cursor-pointer rounded-t-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c82834]/60"
              />
              <button
                type="button"
                onClick={(e) => handleZoneClick('face', e)}
                aria-label={`Boop ${buddyName}'s cheek`}
                title="Boop cheek"
                className="absolute left-[18%] right-[18%] top-[25%] h-[26%] cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c82834]/60"
              />
              <button
                type="button"
                onClick={(e) => handleZoneClick('vest', e)}
                aria-label={`Check ${buddyName}'s uniform badge`}
                title="Check uniform"
                className="absolute left-[22%] right-[22%] top-[51%] h-[28%] cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c82834]/60"
              />
              <button
                type="button"
                onClick={(e) => handleZoneClick('feet', e)}
                aria-label={`Make ${buddyName} hop`}
                title="Little hop"
                className="absolute left-[26%] right-[26%] top-[79%] h-[20%] cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c82834]/60"
              />
            </div>
          </div>
        </div>

        {/* Bed Blanket front layer (tucks over her during cover/asleep/uncover) */}
        <BedBlanketFront
          leftPct={bedCenterPct}
          compact={compact}
          bedPhase={effectiveBedPhase}
        />

        {/* Cozy indigo nighttime tint when sleeping */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[18] bg-[#211d36]/18 transition-opacity duration-700 ${
            isSleeping ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Subtle crimson urgency vignette pulsing around room edges when screaming */}
        {isUrgentScreaming && (
          <div
            aria-hidden="true"
            className="animate-urgent-vignette pointer-events-none absolute inset-0 z-[19] rounded-2xl"
            style={{
              boxShadow: 'inset 0 0 42px rgba(200, 40, 52, 0.38)',
            }}
          />
        )}

        {/* Floating interaction pops */}
        {pops.map((pop) => (
          <span
            key={pop.id}
            aria-hidden="true"
            className="animate-float-pop pointer-events-none absolute z-30 font-mono text-xs font-semibold text-[#c82834] bg-[#ffffff]/95 border border-[#e5dfd9] px-2.5 py-1 rounded-md shadow-sm"
            style={{
              left: `${Math.min(84, Math.max(16, pop.xPercent))}%`,
              top: `${Math.min(82, Math.max(10, pop.yPercent))}%`,
            }}
          >
            {pop.label}
          </span>
        ))}

        {onFloorClick && !compact && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-4 z-20 text-[11px] text-[#5e4d3b]/85"
          >
            Tap anywhere on the floor to call her over
          </span>
        )}
      </div>
    </div>
  );
}
