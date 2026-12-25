import React, { useEffect, useId, useState } from 'react';
import { BedPhase, PlushActivity, PlushAnimation, PlushMood } from '../types';

interface Plush2DSpriteProps {
  activity: PlushActivity;
  animation: PlushAnimation;
  blushActive: boolean;
  consumeProgress?: number;
  carryingEmpty?: 'milk' | 'matcha' | null;
  bedPhase?: BedPhase;
  mood?: PlushMood;
}

/**
 * Renders her posed right forearm, red mitten, and the drink/snack INSIDE the
 * same SVG group (origin at shoulder 150, 160; mouth is at local -40, -31) so
 * her mitten always visibly holds the exact item she is eating or drinking.
 */
function HoldingArmAndProp({
  activity,
  consumeProgress,
  carryingEmpty,
  gradPrefix,
}: {
  activity: PlushActivity;
  consumeProgress: number;
  carryingEmpty: 'milk' | 'matcha' | null;
  gradPrefix: string;
}) {
  const isMilk = activity === 'drink_milk' || carryingEmpty === 'milk';
  const isMatcha = activity === 'drink_matcha' || carryingEmpty === 'matcha';
  const isBread = activity === 'eat_bread' && !carryingEmpty;
  const isCarryingOnly = Boolean(carryingEmpty);

  const p = isCarryingOnly ? 1 : Math.max(0, Math.min(1, consumeProgress));
  const remaining = 1 - p;

  const milkHeight = remaining * 20;
  const matchaHeight = remaining * 19;

  const breadScale = Math.max(0.18, 1 - p * 0.85);
  const breadBiteX = -46 + p * 22;

  return (
    <g transform="translate(150, 160)">
      <g
        className={
          isCarryingOnly
            ? 'sprite-hold-carry'
            : isBread
              ? 'sprite-hold-munch'
              : 'sprite-hold-sip'
        }
      >
        {/* Soft peach forearm with subtle shading */}
        <path
          d={isBread ? 'M2 1 Q10 -4, -18 -18' : 'M2 1 Q10 4, -19 -12'}
          stroke="#232021"
          strokeWidth="17"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={isBread ? 'M2 1 Q10 -4, -18 -18' : 'M2 1 Q10 4, -19 -12'}
          stroke={`url(#${gradPrefix}-skin)`}
          strokeWidth="12.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Strawberry Milk Carton with glossy clear liquid window */}
        {isMilk && (
          <g>
            <path
              d="M-34 -22 L-40 -31"
              stroke="#c82834"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M-34.5 -22 L-40.5 -31"
              stroke="#f79ca8"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M-45 -18 L-34 -25 L-23 -18 Z"
              fill={`url(#${gradPrefix}-pink)`}
              stroke="#232021"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <rect
              x="-45"
              y="-18"
              width="22"
              height="28"
              rx="3"
              fill="#ffffff"
              stroke="#232021"
              strokeWidth="2.1"
            />
            <rect x="-27" y="-17" width="3" height="26" rx="1" fill="#ebe3dd" />
            <rect
              x="-41.5"
              y="-13.5"
              width="15"
              height="20"
              rx="2"
              fill="#f4f1ee"
              stroke="#d7cdc6"
              strokeWidth="1"
            />
            {milkHeight > 0.6 && (
              <>
                <rect
                  x="-41"
                  y={6 - milkHeight}
                  width="14"
                  height={milkHeight}
                  rx="1.2"
                  fill="#f28c9b"
                />
                <rect
                  x="-41"
                  y={6 - milkHeight}
                  width="14"
                  height={Math.min(2.4, milkHeight)}
                  rx="1"
                  fill="#fddde3"
                />
              </>
            )}
            <circle cx="-34" cy="-10" r="2.2" fill="#c82834" opacity={0.9} />
            <path d="M-43 -15 V6" stroke="#ffffff" strokeWidth="1.2" opacity="0.85" />
          </g>
        )}

        {/* Clear Glass Matcha Mug with realistic depth, foam & steam */}
        {isMatcha && (
          <g>
            {matchaHeight > 2 && !isCarryingOnly && (
              <>
                <path
                  d="M-43 -32 C-45 -38, -41 -42, -43 -48"
                  stroke="#ffffff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.9"
                  className="animate-steam-rise"
                />
                <path
                  d="M-33 -33 C-35 -39, -31 -43, -33 -49"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.78"
                  className="animate-steam-rise"
                  style={{ animationDelay: '550ms' }}
                />
              </>
            )}
            <path
              d="M-26 -20 H-21 C-18 -20 -16 -17.5 -16 -14 C-16 -10.5 -18 -8 -21 -8 H-26"
              stroke="#232021"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M-49 -26 H-24 V-12 C-24 -6 -28.5 -2 -34.5 -2 H-38.5 C-44.5 -2 -49 -6 -49 -12 Z"
              fill="#f8f6f2"
              fillOpacity="0.86"
              stroke="#232021"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {matchaHeight > 0.6 && (
              <g>
                <rect
                  x="-47.5"
                  y={-4.5 - matchaHeight}
                  width="22"
                  height={matchaHeight}
                  rx="2.5"
                  fill="#658c4d"
                />
                <ellipse
                  cx="-36.5"
                  cy={-4.5 - matchaHeight}
                  rx="10.8"
                  ry="2.6"
                  fill="#a2c484"
                />
              </g>
            )}
            <path d="M-45 -22 V-9" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.78" />
            <path d="M-47.5 -9 H-25.5" stroke="#c82834" strokeWidth="1.9" opacity="0.9" />
            <path d="M-49 -26 H-24" stroke="#232021" strokeWidth="2.1" strokeLinecap="round" />
          </g>
        )}

        {/* Golden Bakery Melon Bread shrinking bite-by-bite */}
        {isBread && p < 0.99 && (
          <g>
            <g transform={`translate(-22, -24) scale(${breadScale}, ${Math.max(0.42, 1 - p * 0.55)}) translate(22, 24)`}>
              <ellipse
                cx="-34"
                cy="-24"
                rx="16.5"
                ry="12.5"
                fill={`url(#${gradPrefix}-bread)`}
                stroke="#232021"
                strokeWidth="2.2"
              />
              <ellipse cx="-35" cy="-27.5" rx="12" ry="6.5" fill="#fce19b" opacity="0.78" />
              <path
                d="M-44 -29 L-31 -16 M-38 -32 L-24 -19 M-28 -31 L-41 -17 M-22 -25 L-33 -15"
                stroke="#b87d1c"
                strokeWidth="1.7"
                strokeLinecap="round"
                opacity="0.88"
              />
            </g>
            {p > 0.08 && (
              <circle
                cx={breadBiteX}
                cy="-25"
                r={3.2 + p * 2.2}
                fill="#fae9de"
                stroke="#232021"
                strokeWidth="1.2"
                opacity="0.96"
              />
            )}
          </g>
        )}

        {/* Plush red mitten gripping prop with velvet sheen */}
        <g
          transform={
            isBread
              ? 'translate(-20, -19) rotate(-18)'
              : isMatcha
                ? 'translate(-19, -13) rotate(-10)'
                : 'translate(-23, -8) rotate(-8)'
          }
        >
          <rect
            x="-7.5"
            y="-8.5"
            width="15"
            height="17"
            rx="7.5"
            fill={`url(#${gradPrefix}-crimson)`}
            stroke="#232021"
            strokeWidth="2.1"
          />
          <ellipse cx="-2" cy="-3.5" rx="3.2" ry="2" fill="#f78992" opacity="0.5" />
          <ellipse
            cx="-7"
            cy="-2"
            rx="4.6"
            ry="3.6"
            fill="#d9323e"
            stroke="#232021"
            strokeWidth="1.9"
          />
        </g>
      </g>
    </g>
  );
}

export function Plush2DSprite({
  activity,
  animation,
  blushActive,
  consumeProgress = 0,
  carryingEmpty = null,
  bedPhase = 'none',
  mood = 'normal',
}: Plush2DSpriteProps) {
  const gradPrefix = useId().replace(/:/g, '');
  const [isBlinking, setIsBlinking] = useState(false);

  const isSeated =
    (bedPhase === 'sit' || bedPhase === 'sit_up' || bedPhase === 'stretch') &&
    animation === 'none';
  const isStretching = bedPhase === 'stretch' && animation === 'none';
  const isEyesClosedSleep =
    (bedPhase === 'lay' ||
      bedPhase === 'cover' ||
      bedPhase === 'asleep' ||
      (activity === 'sleep' && bedPhase === 'none')) &&
    animation === 'none';
  const isDrowsy =
    (bedPhase === 'sit' ||
      bedPhase === 'uncover' ||
      bedPhase === 'sit_up' ||
      (mood === 'tired' && bedPhase === 'none')) &&
    animation === 'none';
  const isSleeping = activity === 'sleep' && animation === 'none';
  const isDrinking =
    (activity === 'drink_milk' || activity === 'drink_matcha') &&
    animation === 'none';
  const isEating = activity === 'eat_bread' && animation === 'none';
  const isWalking = activity === 'walk' && animation === 'none';
  const isPatHappy = animation === 'squish' || animation === 'hop';
  const isAngry = mood === 'angry' && !isSleeping && !isDrinking && !isEating;
  const isSad = mood === 'sad' && !isSleeping && !isDrinking && !isEating;
  const isHappy = (mood === 'happy' || isPatHappy || isStretching) && !isSleeping;
  const showRosy = blushActive || isEating || isHappy || isAngry;

  useEffect(() => {
    if (isSleeping) return;
    let blinkTimeout: number | undefined;
    const interval = window.setInterval(() => {
      if (Math.random() < 0.72) {
        setIsBlinking(true);
        blinkTimeout = window.setTimeout(() => setIsBlinking(false), 150);
      }
    }, 3200);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout !== undefined) window.clearTimeout(blinkTimeout);
    };
  }, [isSleeping]);

  return (
    <svg
      viewBox="0 0 220 265"
      preserveAspectRatio="xMidYMax meet"
      className="h-full w-full overflow-visible select-none"
      role="img"
      aria-label="2D illustrated plushie character wearing a pink and red peaked cap and crimson uniform"
    >
      <defs>
        {/* Soft matte plush skin gradient */}
        <radialGradient id={`${gradPrefix}-skin`} cx="46%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#fdf0e7" />
          <stop offset="72%" stopColor="#f5dfd1" />
          <stop offset="100%" stopColor="#e7c6b3" />
        </radialGradient>

        {/* Silky plush charcoal-black hair gradient */}
        <linearGradient id={`${gradPrefix}-hair`} x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#3c373a" />
          <stop offset="38%" stopColor="#262324" />
          <stop offset="100%" stopColor="#141213" />
        </linearGradient>

        {/* Velvet crimson uniform gradient */}
        <linearGradient id={`${gradPrefix}-crimson`} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#e53e4a" />
          <stop offset="48%" stopColor="#cb2633" />
          <stop offset="100%" stopColor="#941620" />
        </linearGradient>

        {/* Deep pleated skirt gradient */}
        <linearGradient id={`${gradPrefix}-skirt`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#d92f3c" />
          <stop offset="65%" stopColor="#bd212e" />
          <stop offset="100%" stopColor="#8c1520" />
        </linearGradient>

        {/* Soft felt pink cap & sleeves */}
        <linearGradient id={`${gradPrefix}-pink`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#f9bcc5" />
          <stop offset="55%" stopColor="#f29aa6" />
          <stop offset="100%" stopColor="#dd7c8a" />
        </linearGradient>

        {/* Fuzzy golden pom-poms & bobbles */}
        <radialGradient id={`${gradPrefix}-gold`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffec99" />
          <stop offset="55%" stopColor="#f2c94c" />
          <stop offset="100%" stopColor="#d19a21" />
        </radialGradient>

        {/* Warm bakery melon bread */}
        <radialGradient id={`${gradPrefix}-bread`} cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fae095" />
          <stop offset="62%" stopColor="#eebb55" />
          <stop offset="100%" stopColor="#cb8c22" />
        </radialGradient>

        {/* Glassy dark eye iris */}
        <linearGradient id={`${gradPrefix}-eye`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#1e1b1b" />
          <stop offset="62%" stopColor="#352f2f" />
          <stop offset="100%" stopColor="#544b48" />
        </linearGradient>

        {/* Soft blurred cheek blush */}
        <radialGradient id={`${gradPrefix}-blush`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isAngry ? '#df4350' : '#f08690'} stopOpacity="0.92" />
          <stop offset="100%" stopColor={isAngry ? '#df4350' : '#f08690'} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Back pigtails (sway gently behind head with silky sheen) */}
      <g className={isWalking ? 'sprite-pigtail-bounce' : 'sprite-pigtail-idle'}>
        <path
          d="M54 118 C40 120, 26 130, 28 140 C34 139, 38 136, 41 134 C38 143, 39 152, 46 156 C50 150, 52 146, 54 142 C54 149, 57 154, 62 155 C66 146, 67 132, 62 121 Z"
          fill={`url(#${gradPrefix}-hair)`}
          stroke="#181617"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M51 124 Q39 130 35 136" stroke="#5c5659" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.55" />
        <path
          d="M166 118 C180 120, 194 130, 192 140 C186 139, 182 136, 179 134 C182 143, 181 152, 174 156 C170 150, 168 146, 166 142 C166 149, 163 154, 158 155 C154 146, 153 132, 158 121 Z"
          fill={`url(#${gradPrefix}-hair)`}
          stroke="#181617"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M169 124 Q181 130 185 136" stroke="#5c5659" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.55" />
      </g>

      {/* Left Leg + Pink Ribbed Sock + Red Sneaker */}
      <g
        className={isWalking ? 'sprite-leg-left' : ''}
        style={
          isSeated
            ? { transformOrigin: '92px 218px', transform: 'translate(-5px, -16px) scale(1.06, 0.72)' }
            : undefined
        }
      >
        <rect x="82" y="214" width="21" height="24" rx="6" fill={`url(#${gradPrefix}-skin)`} stroke="#232021" strokeWidth="2.1" />
        {/* Soft skirt cast shadow on upper thigh */}
        <rect x="83" y="215" width="19" height="8" rx="3" fill="#c79e89" opacity="0.45" />
        <rect x="80" y="229" width="25" height="19" rx="5" fill={`url(#${gradPrefix}-pink)`} stroke="#232021" strokeWidth="2.1" />
        {/* Subtle sock cuff rib line */}
        <path d="M82 233 H103" stroke="#fce2e6" strokeWidth="1.4" opacity="0.7" />
        <path
          d="M78 249 C78 243, 83 240, 92.5 240 C102 240, 107 243, 107 249 V256 C107 260, 103 263, 92.5 263 C82 263, 78 260, 78 256 Z"
          fill={`url(#${gradPrefix}-crimson)`}
          stroke="#232021"
          strokeWidth="2.2"
        />
        {/* Sneaker sheen + stitched strap */}
        <path d="M83 243 Q92.5 241 101 243" stroke="#f78992" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.65" />
        <rect x="82" y="246" width="21" height="6" rx="3" fill="#f7bcc5" stroke="#232021" strokeWidth="1.5" />
        <path
          d="M78.5 256 C82 262, 103 262, 106.5 256 V259 C105 265, 80 265, 78.5 259 Z"
          fill="#fbf8f5"
          stroke="#232021"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M83 260.5 H102" stroke="#d9d1c9" strokeWidth="1" opacity="0.8" />
      </g>

      {/* Right Leg + Pink Ribbed Sock + Red Sneaker */}
      <g
        className={isWalking ? 'sprite-leg-right' : ''}
        style={
          isSeated
            ? { transformOrigin: '128px 218px', transform: 'translate(5px, -16px) scale(1.06, 0.72)' }
            : undefined
        }
      >
        <rect x="117" y="214" width="21" height="24" rx="6" fill={`url(#${gradPrefix}-skin)`} stroke="#232021" strokeWidth="2.1" />
        <rect x="118" y="215" width="19" height="8" rx="3" fill="#c79e89" opacity="0.45" />
        <rect x="115" y="229" width="25" height="19" rx="5" fill={`url(#${gradPrefix}-pink)`} stroke="#232021" strokeWidth="2.1" />
        <path d="M117 233 H138" stroke="#fce2e6" strokeWidth="1.4" opacity="0.7" />
        <path
          d="M113 249 C113 243, 118 240, 127.5 240 C137 240, 142 243, 142 249 V256 C142 260, 138 263, 127.5 263 C117 263, 113 260, 113 256 Z"
          fill={`url(#${gradPrefix}-crimson)`}
          stroke="#232021"
          strokeWidth="2.2"
        />
        <path d="M118 243 Q127.5 241 136 243" stroke="#f78992" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.65" />
        <rect x="117" y="246" width="21" height="6" rx="3" fill="#f7bcc5" stroke="#232021" strokeWidth="1.5" />
        <path
          d="M113.5 256 C117 262, 138 262, 141.5 256 V259 C140 265, 115 265, 113.5 259 Z"
          fill="#fbf8f5"
          stroke="#232021"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M118 260.5 H137" stroke="#d9d1c9" strokeWidth="1" opacity="0.8" />
      </g>

      {/* Pleated Crimson Velvet Skirt with Real Pleat Shadows & Double Pink Hem Stripes */}
      <g>
        <path
          d="M78 186 H142 L156 220 C136 225.5, 84 225.5, 64 220 Z"
          fill={`url(#${gradPrefix}-skirt)`}
          stroke="#232021"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Soft dimensional pleat shadow bands */}
        <path d="M90 187 L82 221 L89 222 L95 187 Z" fill="#7c101a" opacity="0.28" />
        <path d="M103 187 L101 223 L107 223 L108 187 Z" fill="#7c101a" opacity="0.2" />
        <path d="M117 187 L119 223 L125 222 L122 187 Z" fill="#7c101a" opacity="0.24" />
        <path d="M130 187 L138 221 L145 220 L135 187 Z" fill="#7c101a" opacity="0.28" />
        {/* Warm fabric fold highlight */}
        <path d="M96 189 L92 208 M112 189 V208 M126 189 L130 208" stroke="#f06e79" strokeWidth="2" opacity="0.32" strokeLinecap="round" />
        {/* Double pink hem stripes */}
        <path d="M68 209 C88 214, 132 214, 152 209" stroke="#f7c2ca" strokeWidth="3.1" fill="none" />
        <path d="M65.5 215.5 C86 220.5, 134 220.5, 154.5 215.5" stroke="#f7c2ca" strokeWidth="3.1" fill="none" />
        {/* Crisp pleat seams */}
        <path d="M90 187 L82 221 M103 187 L101 223 M117 187 L119 223 M130 187 L138 221" stroke="#7d121c" strokeWidth="1.7" strokeLinecap="round" />
      </g>

      {/* Left Arm */}
      <g
        className={
          isStretching ? 'sprite-arm-stretch-left' : isWalking ? 'sprite-arm-left' : ''
        }
      >
        <path
          d="M78 148 C64 148, 56 156, 56 168 C62 171, 70 171, 76 167 Z"
          fill={`url(#${gradPrefix}-pink)`}
          stroke="#232021"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M58 156 H75 M57 162 H74" stroke="#fde8ec" strokeWidth="2.3" />
        <path d="M66 168 L54 186" stroke="#232021" strokeWidth="18" strokeLinecap="round" />
        <path d="M66 168 L54 186" stroke={`url(#${gradPrefix}-skin)`} strokeWidth="13.5" strokeLinecap="round" />
        <g transform="translate(49, 189) rotate(24)">
          <rect x="-9" y="-9" width="18" height="22" rx="9" fill={`url(#${gradPrefix}-crimson)`} stroke="#232021" strokeWidth="2.1" />
          <ellipse cx="-2.5" cy="-3" rx="3" ry="4.5" fill="#f78992" opacity="0.45" />
          <ellipse cx="9" cy="-1" rx="4.8" ry="6.5" transform="rotate(28 9 -1)" fill="#d62834" stroke="#232021" strokeWidth="2" />
        </g>
      </g>

      {/* Right Arm */}
      <g
        className={
          isStretching ? 'sprite-arm-stretch-right' : isWalking ? 'sprite-arm-right' : ''
        }
      >
        <path
          d="M142 148 C156 148, 164 156, 164 168 C158 171, 150 171, 144 167 Z"
          fill={`url(#${gradPrefix}-pink)`}
          stroke="#232021"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M145 156 H162 M146 162 H163" stroke="#fde8ec" strokeWidth="2.3" />
        {!isDrinking && !isEating && !carryingEmpty && (
          <>
            <path d="M154 168 L166 186" stroke="#232021" strokeWidth="18" strokeLinecap="round" />
            <path d="M154 168 L166 186" stroke={`url(#${gradPrefix}-skin)`} strokeWidth="13.5" strokeLinecap="round" />
            <g transform="translate(171, 189) rotate(-24)">
              <rect x="-9" y="-9" width="18" height="22" rx="9" fill={`url(#${gradPrefix}-crimson)`} stroke="#232021" strokeWidth="2.1" />
              <ellipse cx="2.5" cy="-3" rx="3" ry="4.5" fill="#f78992" opacity="0.45" />
              <ellipse cx="-9" cy="-1" rx="4.8" ry="6.5" transform="rotate(-28 -9 -1)" fill="#d62834" stroke="#232021" strokeWidth="2" />
            </g>
          </>
        )}
      </g>

      {/* Crimson Attendant Vest & Stitched Peter Pan Collar */}
      <g>
        <path
          d="M78 148 H142 L144 188 L125 196 L110 187 L95 196 L76 188 Z"
          fill={`url(#${gradPrefix}-crimson)`}
          stroke="#232021"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Soft collar cast shadow on vest */}
        <path d="M84 150 Q110 164 136 150" stroke="#7d121c" strokeWidth="6" opacity="0.28" fill="none" />
        {/* Diagonal wrap overlap seam + stitching */}
        <path d="M110 154 L126 195" stroke="#80131d" strokeWidth="2" strokeLinecap="round" />
        <path d="M107 156 L122 193" stroke="#f78992" strokeWidth="1" strokeDasharray="2 3" opacity="0.5" />

        {/* Glossy yellow name badge */}
        <rect x="85" y="165" width="16" height="6.8" rx="1.6" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.5" />
        <path d="M87 167 H95" stroke="#fff7cc" strokeWidth="1.2" strokeLinecap="round" opacity="0.9" />

        {/* Pearly white buttons with soft shadow */}
        <circle cx="123.5" cy="169" r="2.7" fill="#7d121c" opacity="0.3" />
        <circle cx="123" cy="168" r="2.6" fill="#ffffff" stroke="#232021" strokeWidth="1.4" />
        <circle cx="126.5" cy="179" r="2.7" fill="#7d121c" opacity="0.3" />
        <circle cx="126" cy="178" r="2.6" fill="#ffffff" stroke="#232021" strokeWidth="1.4" />

        {/* White rounded Peter Pan collar */}
        <path
          d="M84 145 Q96 161 110 148 Q124 161 136 145 Q122 141 110 143 Q98 141 84 145 Z"
          fill="#fcfbfa"
          stroke="#232021"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Red ribbon bow */}
        <path d="M110 148 C102 143, 98 150, 102 153 C106 154, 108 151, 110 148 Z" fill="#c82834" stroke="#232021" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M110 148 C118 143, 122 150, 118 153 C114 154, 112 151, 110 148 Z" fill="#c82834" stroke="#232021" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M108 150 L102 164 M112 150 L118 164" stroke="#c82834" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="110" cy="148.5" r="3" fill="#e53e4a" stroke="#232021" strokeWidth="1.5" />
      </g>

      {/* Head, Ears, Shaded Face, Glassy Eyes, Hair Sheen & Dimensional Cap */}
      <g className={isDrinking ? 'sprite-head-sip' : isEating ? 'sprite-head-munch' : ''}>
        <ellipse cx="110" cy="96" rx="64" ry="54" fill={`url(#${gradPrefix}-hair)`} stroke="#181617" strokeWidth="2.2" />

        {/* Cute rounded ears with soft inner warmth */}
        <circle cx="49" cy="108" r="10.5" fill={`url(#${gradPrefix}-skin)`} stroke="#232021" strokeWidth="2.1" />
        <circle cx="51" cy="109" r="5" fill="#e7beab" opacity="0.5" />
        <circle cx="171" cy="108" r="10.5" fill={`url(#${gradPrefix}-skin)`} stroke="#232021" strokeWidth="2.1" />
        <circle cx="169" cy="109" r="5" fill="#e7beab" opacity="0.5" />

        {/* Plush matte face base */}
        <path
          d="M55 96 C55 60, 165 60, 165 96 C165 130, 144 148, 110 148 C76 148, 55 130, 55 96 Z"
          fill={`url(#${gradPrefix}-skin)`}
          stroke="#232021"
          strokeWidth="2.3"
        />

        {/* Delicate shadow cast under hair bangs across forehead */}
        <path
          d="M60 92 Q80 100 110 92 Q140 100 160 92 L156 76 H64 Z"
          fill="#c99c87"
          opacity="0.22"
        />

        {/* Airbrushed radial cheek blush */}
        <ellipse
          cx="73"
          cy="118"
          rx={showRosy ? 17 : 13}
          ry={showRosy ? 10 : 8}
          fill={`url(#${gradPrefix}-blush)`}
          opacity={isAngry ? 0.92 : showRosy ? 0.85 : isSad ? 0.25 : 0.45}
          style={{ transition: 'opacity 250ms ease' }}
        />
        <ellipse
          cx="147"
          cy="118"
          rx={showRosy ? 17 : 13}
          ry={showRosy ? 10 : 8}
          fill={`url(#${gradPrefix}-blush)`}
          opacity={isAngry ? 0.92 : showRosy ? 0.85 : isSad ? 0.25 : 0.45}
          style={{ transition: 'opacity 250ms ease' }}
        />

        {/* Expressive Eyes */}
        {isEyesClosedSleep ? (
          <g>
            <path d="M74 107 Q84 114 94 107" stroke="#232021" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M126 107 Q136 114 146 107" stroke="#232021" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          </g>
        ) : isAngry ? (
          <g>
            <path d="M73 102 L95 107 V113 C95 117.5, 90.2 120.5, 84 120.5 C77.8 120.5, 73 117.5, 73 113 Z" fill={`url(#${gradPrefix}-eye)`} stroke="#1d1918" strokeWidth="1.6" />
            <circle cx="84" cy="112" r="2.4" fill="#ffffff" />
            <path d="M70 100 L97 107.5" stroke="#181515" strokeWidth="4.4" strokeLinecap="round" />

            <path d="M147 102 L125 107 V113 C125 117.5, 129.8 120.5, 136 120.5 C142.2 120.5, 147 117.5, 147 113 Z" fill={`url(#${gradPrefix}-eye)`} stroke="#1d1918" strokeWidth="1.6" />
            <circle cx="136" cy="112" r="2.4" fill="#ffffff" />
            <path d="M150 100 L123 107.5" stroke="#181515" strokeWidth="4.4" strokeLinecap="round" />
          </g>
        ) : isSad ? (
          <g>
            <path d="M73 103 H95 V111 C95 117.5, 90 122, 84 122 C78 122, 73 117.5, 73 111 Z" fill={`url(#${gradPrefix}-eye)`} stroke="#1d1918" strokeWidth="1.5" />
            <circle cx="80" cy="108" r="3" fill="#ffffff" opacity="0.96" />
            <circle cx="88" cy="116.5" r="1.8" fill="#a8dcff" opacity="0.95" />
            <path d="M71 105 L96 100" stroke="#181515" strokeWidth="3.6" strokeLinecap="round" />

            <path d="M125 103 H147 V111 C147 117.5, 142 122, 136 122 C130 122, 125 117.5, 125 111 Z" fill={`url(#${gradPrefix}-eye)`} stroke="#1d1918" strokeWidth="1.5" />
            <circle cx="132" cy="108" r="3" fill="#ffffff" opacity="0.96" />
            <circle cx="140" cy="116.5" r="1.8" fill="#a8dcff" opacity="0.95" />
            <path d="M124 100 L149 105" stroke="#181515" strokeWidth="3.6" strokeLinecap="round" />

            {/* Glossy teardrop */}
            <path d="M70 115 C66.5 121, 66.5 126, 70 126 C73.5 126, 73.5 121, 70 115 Z" fill="#82c6f7" stroke="#232021" strokeWidth="1.2" />
            <circle cx="69" cy="121.5" r="1.1" fill="#ffffff" opacity="0.9" />
          </g>
        ) : isEating || isHappy ? (
          <g>
            <path d="M74 108 Q84 98 94 108" stroke="#232021" strokeWidth="3.3" strokeLinecap="round" fill="none" />
            <path d="M126 108 Q136 98 146 108" stroke="#232021" strokeWidth="3.3" strokeLinecap="round" fill="none" />
          </g>
        ) : isDrowsy ? (
          <g>
            <path d="M73 105 H95 V111 C95 115.5, 90.2 118.5, 84 118.5 C77.8 118.5, 73 115.5, 73 111 Z" fill={`url(#${gradPrefix}-eye)`} stroke="#1d1918" strokeWidth="1.5" />
            <path d="M70 105.5 L97 104.5" stroke="#181515" strokeWidth="4" strokeLinecap="round" />
            <path d="M125 105 H147 V111 C147 115.5, 142.2 118.5, 136 118.5 C129.8 118.5, 125 115.5, 125 111 Z" fill={`url(#${gradPrefix}-eye)`} stroke="#1d1918" strokeWidth="1.5" />
            <path d="M123 104.5 L150 105.5" stroke="#181515" strokeWidth="4" strokeLinecap="round" />
          </g>
        ) : isBlinking ? (
          <g>
            <path d="M73 106 H95" stroke="#232021" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M125 106 H147" stroke="#232021" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {/* Left signature deadpan glassy eye */}
            <path d="M72 97 H96 V109 C96 116.5, 90.5 121.5, 84 121.5 C77.5 121.5, 72 116.5, 72 109 Z" fill={`url(#${gradPrefix}-eye)`} stroke="#1d1918" strokeWidth="1.6" />
            <ellipse cx="84" cy="113" rx="6.6" ry="5.4" fill="#181515" />
            <ellipse cx="84" cy="118.2" rx="4.5" ry="1.8" fill="#706663" opacity="0.45" />
            <circle cx="79.5" cy="103" r="1.4" fill="#ffffff" opacity="0.55" />
            <path d="M69 98.5 L97 97" stroke="#181515" strokeWidth="4.2" strokeLinecap="round" />

            {/* Right signature deadpan glassy eye */}
            <path d="M124 97 H148 V109 C148 116.5, 142.5 121.5, 136 121.5 C129.5 121.5, 124 116.5, 124 109 Z" fill={`url(#${gradPrefix}-eye)`} stroke="#1d1918" strokeWidth="1.6" />
            <ellipse cx="136" cy="113" rx="6.6" ry="5.4" fill="#181515" />
            <ellipse cx="136" cy="118.2" rx="4.5" ry="1.8" fill="#706663" opacity="0.45" />
            <circle cx="131.5" cy="103" r="1.4" fill="#ffffff" opacity="0.55" />
            <path d="M123 97 L151 98.5" stroke="#181515" strokeWidth="4.2" strokeLinecap="round" />
          </g>
        )}

        {/* Tiny peach upper-eyelid creases */}
        <path d="M77 90 Q84 88 91 90" stroke="#d89773" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M129 90 Q136 88 143 90" stroke="#d89773" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Expressive eyebrows */}
        {isAngry ? (
          <g>
            <path d="M72 80 L96 90" stroke="#232021" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M148 80 L124 90" stroke="#232021" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        ) : isSad ? (
          <g>
            <path d="M74 87 L94 79" stroke="#232021" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M146 87 L126 79" stroke="#232021" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M76 80 Q84 77 92 80" stroke="#232021" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M128 80 Q136 77 144 80" stroke="#232021" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* Mouth */}
        {isDrinking ? (
          <ellipse cx="110" cy="129" rx="3" ry="3.2" fill="#232021" />
        ) : isEating ? (
          <ellipse cx="110" cy="129" rx="5" ry="3.6" fill="#d96b73" stroke="#232021" strokeWidth="1.8" className="sprite-mouth-chew" />
        ) : isAngry ? (
          <g>
            <path d="M97 124 Q110 120 123 124 C124 134, 118 140, 110 140 C102 140, 96 134, 97 124 Z" fill="#b5202e" stroke="#232021" strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M100 125.5 H120" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M104 136 Q110 132 116 136" fill="#f0828b" />
          </g>
        ) : isSad ? (
          <path d="M102 133 Q110 125 118 133" stroke="#232021" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        ) : isStretching ? (
          <ellipse cx="110" cy="130" rx="4.6" ry="3.8" fill="#d96b73" stroke="#232021" strokeWidth="1.8" />
        ) : isEyesClosedSleep || isDrowsy ? (
          <ellipse cx="110" cy="130" rx="2.6" ry="2" fill="#8b5a58" opacity="0.65" />
        ) : isHappy ? (
          <path d="M102 126 Q110 134 118 126" stroke="#232021" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M106.5 129 H113.5" stroke="#232021" strokeWidth="2.4" strokeLinecap="round" />
        )}

        {/* Front Hair Bangs with silky plush sheen */}
        <path
          d="M46 112 C42 74, 62 36, 110 36 C158 36, 178 74, 174 112 C172 122, 165 125, 161 118 C160 101, 158 84, 150 76 L151 100 L141 79 L136 99 L126 71 L118 99 L110 66 L101 99 L93 72 L84 99 L77 79 L69 101 L70 76 C62 84, 60 101, 59 118 C55 125, 48 122, 46 112 Z"
          fill={`url(#${gradPrefix}-hair)`}
          stroke="#181617"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Angelic subtle curved hair highlight arcs */}
        <path
          d="M84 56 Q110 47 136 56"
          stroke="#6b6568"
          strokeWidth="3.6"
          strokeLinecap="round"
          fill="none"
          opacity="0.45"
        />
        <path
          d="M66 68 Q75 61 84 63 M140 61 Q150 63 158 70"
          stroke="#6b6568"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          opacity="0.38"
        />

        {/* Glossy fuzzy yellow bobble hair ties */}
        <g>
          <circle cx="53" cy="118" r="7" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.9" />
          <circle cx="51" cy="115.5" r="1.8" fill="#fff7cc" opacity="0.85" />
          <circle cx="48" cy="127" r="6.6" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.9" />
          <circle cx="58" cy="128" r="6.8" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.9" />

          <circle cx="167" cy="118" r="7" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.9" />
          <circle cx="165" cy="115.5" r="1.8" fill="#fff7cc" opacity="0.85" />
          <circle cx="172" cy="127" r="6.6" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.9" />
          <circle cx="162" cy="128" r="6.8" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.9" />
        </g>

        {/* Dimensional Tilted Pink-and-Red Peaked Cap with subtle brim shadow & stitching */}
        <g transform="translate(82, 44) rotate(-17)">
          {/* Soft brim shadow onto hair */}
          <ellipse cx="0" cy="24" rx="28" ry="6" fill="#0d0b0c" opacity="0.3" />
          {/* Golden fuzzy pom-pom pairs */}
          <circle cx="30" cy="-12" r="5.6" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.8" />
          <circle cx="28.5" cy="-13.8" r="1.4" fill="#fff7cc" opacity="0.85" />
          <circle cx="34" cy="-3" r="5.4" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.8" />
          <circle cx="-30" cy="4" r="5.4" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.8" />
          <circle cx="-26" cy="13" r="5.2" fill={`url(#${gradPrefix}-gold)`} stroke="#232021" strokeWidth="1.8" />

          {/* Plush pink crown */}
          <path
            d="M-30 2 C-30 -24, 30 -24, 30 2 V12 H-30 Z"
            fill={`url(#${gradPrefix}-pink)`}
            stroke="#232021"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M-18 -9 C-8 -16, 8 -16, 18 -9" stroke="#fde6ea" strokeWidth="3.8" strokeLinecap="round" fill="none" opacity="0.88" />
          {/* Crimson velvet band */}
          <rect x="-31" y="0" width="62" height="12" rx="4" fill={`url(#${gradPrefix}-crimson)`} stroke="#232021" strokeWidth="2.1" />
          <path d="M-26 3.5 H26" stroke="#f78992" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.55" />
          {/* Curved peaked visor */}
          <path
            d="M-32 10 Q0 28 32 10 L29 18 Q0 34 -29 18 Z"
            fill="#b91e2a"
            stroke="#232021"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M-23 18 Q0 29 23 18" stroke="#f27a84" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.5" />
        </g>
      </g>

      {/* Unified posed arm + red mitten + drink/snack */}
      {(isDrinking || isEating || Boolean(carryingEmpty)) && (
        <HoldingArmAndProp
          activity={activity}
          consumeProgress={consumeProgress}
          carryingEmpty={carryingEmpty}
          gradPrefix={gradPrefix}
        />
      )}

      {/* Golden melon bread crumbs */}
      {isEating && (
        <g aria-hidden="true">
          <circle cx="104" cy="135" r="2.4" fill="#d99d2b" className="animate-crumb-fall" style={{ ['--crumb-dx' as string]: '-10px', animationDelay: '0ms' }} />
          <circle cx="112" cy="136" r="2" fill="#c98c24" className="animate-crumb-fall" style={{ ['--crumb-dx' as string]: '10px', animationDelay: '340ms' }} />
          <circle cx="108" cy="135" r="1.8" fill="#f0be59" className="animate-crumb-fall" style={{ ['--crumb-dx' as string]: '-2px', animationDelay: '660ms' }} />
        </g>
      )}

      {/* Pulsing classic anger vein pop mark when screaming for food/drink */}
      {isAngry && (
        <g transform="translate(158, 56)" className="animate-anger-pulse" aria-hidden="true">
          <path
            d="M-8 -2 Q-2 -2 -2 -8 M2 -8 Q2 -2 8 -2 M8 2 Q2 2 2 8 M-2 8 Q-2 2 -8 2"
            stroke="#c82834"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* Little glossy sweat drop when tired & heading to bed */}
      {mood === 'tired' && !isSleeping && (
        <g aria-hidden="true">
          <path d="M158 76 C154 83, 154 89, 158 89 C162 89, 162 83, 158 76 Z" fill="#82c6f7" stroke="#232021" strokeWidth="1.4" />
          <circle cx="157" cy="83.5" r="1.1" fill="#ffffff" opacity="0.9" />
        </g>
      )}
    </svg>
  );
}
