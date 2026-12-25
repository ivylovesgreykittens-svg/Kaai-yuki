import { BoothCornerMark, BoothFilter, BoothFrameStyle, CareTreat, PlushZone, StampDefinition } from '../types';

export const PLUSH_IMAGE_SRC =
  '/assets/aistudio/IMG_966243d4-3665-4e40-940a-6f0d4ea47ddf_595ea1d3.jpg';

export const INITIAL_GREETINGS: string[] = [
  'Counter is open. Take your time.',
  'Standing by at the desk.',
  'Ready when you are. Cap is straight.',
  'No rush. Just one task at a time.',
];

export const ZONE_LINES: Record<PlushZone, string[]> = {
  cap: [
    'Cap adjusted. Thank you.',
    'Careful with the yellow pom-poms.',
    'Pat received. Logged on the clipboard.',
    'Still slightly tilted? I like it this way.',
    'Gentle pats are within desk policy.',
  ],
  face: [
    '...Yes, I am listening.',
    'Please do not squish the blush.',
    'This is my enthusiastic face.',
    'Cheeks warm. Professionalism intact.',
    'You are staring again.',
  ],
  vest: [
    'Uniform checked. Name badge secure.',
    'Ribbon is tied properly today.',
    'On duty. No tips required.',
    'Two white buttons, both accounted for.',
    'Need help organizing your desk?',
  ],
  feet: [
    'Red sneakers, ready for errands.',
    'Tiny hop executed.',
    'Shoes stay on behind the counter.',
    'Ready to fetch another break timer.',
  ],
};

export const CARE_TREATS: CareTreat[] = [
  {
    id: 'strawberry_milk',
    name: 'Strawberry Milk',
    detail: 'Sweet carton · +36 Thirst',
    moodDelta: 18,
    energyDelta: 8,
    snackDelta: 6,
    thirstDelta: 36,
    popLabel: '+Milk',
    lines: [
      'Chilled just right. I feel so much better!',
      'Matches the sleeves. Best drink ever!',
      'Thank you! Sipping happily now.',
    ],
  },
  {
    id: 'matcha',
    name: 'Warm Matcha',
    detail: 'Quiet mug · +30 Thirst',
    moodDelta: 16,
    energyDelta: 18,
    snackDelta: 4,
    thirstDelta: 30,
    popLabel: '+Tea',
    lines: [
      'Good temperature. Thank you so much!',
      'Calm hands, happy shift.',
      'Steam warmed my cheeks right up.',
    ],
  },
  {
    id: 'melon_bread',
    name: 'Melon Bread',
    detail: 'Bakery wrap · +34 Hunger',
    moodDelta: 18,
    energyDelta: 10,
    snackDelta: 34,
    thirstDelta: -4,
    popLabel: '+Bread',
    lines: [
      'Crispy top! Thank you for feeding me!',
      'Yay, melon bread! So happy right now.',
      'Eating in tiny happy bites.',
    ],
  },
  {
    id: 'nap',
    name: 'Counter Rest',
    detail: 'Eyes shut · +42 Energy',
    moodDelta: 10,
    energyDelta: 42,
    snackDelta: -4,
    thirstDelta: -4,
    popLabel: 'Zzz',
    lines: [
      'Getting sleepy... heading to bed.',
      'Time to tuck in for a quick nap.',
      'Quiet afternoon nap. Very respectable.',
    ],
  },
];

export const TIRED_LINES: string[] = [
  'Yawn... energy is low. Walking to bed now.',
  'My eyelids are heavy... time for a nap.',
  'So tired... heading to my bed to sleep.',
];

export const BEG_FOOD_LINES: string[] = [
  'Please feed me... my tummy is grumbling.',
  'I am getting hungry... melon bread, please?',
  'Sad and hungry... could I have a snack?',
];

export const SCREAM_FOOD_LINES: string[] = [
  'HEY!! FEED ME RIGHT NOW!!',
  'I AM STARVING!! MELON BREAD, PLEASE!!',
  'STOP IGNORING ME AND FEED ME!!',
];

export const BEG_DRINK_LINES: string[] = [
  'Please give me a drink... I am so thirsty.',
  'My throat is dry... strawberry milk or tea?',
  'Sad and thirsty... can I have a drink?',
];

export const SCREAM_DRINK_LINES: string[] = [
  'HEY!! GIVE ME A DRINK RIGHT NOW!!',
  'I AM SO THIRSTY!! POUR SOMETHING!!',
  'WATER! MILK! TEA! ANYTHING!!',
];

export const HAPPY_FED_LINES: string[] = [
  'Yay! Thank you for feeding me!',
  'Melon bread saved the day. So happy!',
  'Full tummy, happy cap!',
];

export const HAPPY_DRINK_LINES: string[] = [
  'Ahh, so refreshing! Thank you!',
  'Yay, a drink! I am happy again!',
  'Much better! Cap is straight and smiling.',
];

export const FOCUS_IDLE_LINES: string[] = [
  'Stay with the page. I am right here.',
  'No tabs needed right now.',
  'Keeping quiet watch over your timer.',
  'Steady pace beats rushed work.',
  'Halfway feeling starts with sitting down.',
];

export const FOCUS_DONE_LINES: string[] = [
  'Shift complete. Stamp issued.',
  'Good work. Stretch your shoulders.',
  'Timer finished. You may take a breath.',
];

export const STAMP_DEFINITIONS: StampDefinition[] = [
  {
    id: 'first_pat',
    title: 'First Pat',
    requirement: 'Tap the plushie once',
    code: 'ST-01',
  },
  {
    id: 'tea_break',
    title: 'Snack Counter',
    requirement: 'Offer 3 treats or drinks',
    code: 'ST-02',
  },
  {
    id: 'regular',
    title: 'Regular Guest',
    requirement: 'Give 15 head pats',
    code: 'ST-03',
  },
  {
    id: 'first_shift',
    title: 'First Shift',
    requirement: 'Finish a focus timer',
    code: 'ST-04',
  },
  {
    id: 'errand_clerk',
    title: 'Clean Clipboard',
    requirement: 'Complete 3 errands',
    code: 'ST-05',
  },
  {
    id: 'polaroid',
    title: 'Souvenir Snap',
    requirement: 'Download a booth card',
    code: 'ST-06',
  },
];

export const BOOTH_FRAMES: { id: BoothFrameStyle; label: string }[] = [
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'ticket', label: 'Station Ticket' },
  { id: 'stamp', label: 'Cafe Card' },
  { id: 'checker', label: 'Diner Mat' },
];

export const BOOTH_FILTERS: { id: BoothFilter; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'warm', label: 'Warm Film' },
  { id: 'rose', label: 'Soft Rose' },
  { id: 'mono', label: 'Mono Print' },
];

export const BOOTH_CORNER_MARKS: BoothCornerMark[] = [
  'ON DUTY',
  'ON BREAK',
  'ZZZ',
  'OK',
  'NO TALK',
  'NONE',
];

export const BOOTH_CAPTION_PRESETS: string[] = [
  'On duty. Do not rush me.',
  'Currently thinking about melon bread.',
  'Please wait behind the yellow line.',
  'Quiet shift today.',
  'No thoughts. Only red mittens.',
  'Break starts right now.',
];

export function pickRandom<T>(items: T[], exclude?: T): T {
  if (items.length <= 1) return items[0];
  const filtered = exclude !== undefined ? items.filter((i) => i !== exclude) : items;
  const pool = filtered.length > 0 ? filtered : items;
  return pool[Math.floor(Math.random() * pool.length)];
}
