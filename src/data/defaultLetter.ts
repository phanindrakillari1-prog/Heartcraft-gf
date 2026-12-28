import type { ApologyLetter, LetterTheme } from '../types';

export const TEDDY_ASSETS = {
  sorry: '/src/assets/images/teddy_sorry_sign_1798430401150.jpg',
  bouquet: '/src/assets/images/teddy_flowers_bouquet_1798430398819.jpg',
  heart: '/src/assets/images/teddy_hugging_heart_1798430397244.jpg',
  happy: '/src/assets/images/teddy_happy_celebration_1798430401002.jpg',
} as const;

export const THEME_STYLES: Record<
  LetterTheme,
  {
    label: string;
    cardBg: string;
    cardBorder: string;
    ambientBg: string;
    ink: string;
    inkMuted: string;
    accent: string;
    accentHover: string;
    accentSoft: string;
    hairline: string;
    swatch: string;
  }
> = {
  lavender: {
    label: 'Soft Lavender',
    cardBg: 'bg-gradient-to-b from-[#f7f0ff] via-[#f2e6ff] to-[#ead8ff]',
    cardBorder: 'border-[#e3cffc]',
    ambientBg: 'bg-[radial-gradient(circle_at_50%_18%,#4a1d63_0%,#2b0f3e_52%,#190726_100%)]',
    ink: 'text-[#3f1857]',
    inkMuted: 'text-[#6c4484]',
    accent: 'bg-[#6f3396]',
    accentHover: 'hover:bg-[#5c2780]',
    accentSoft: 'bg-[#e7d4fc]/80',
    hairline: 'border-[#d8bbf7]',
    swatch: 'bg-[#e8d2ff]',
  },
  blush: {
    label: 'Rose Blush',
    cardBg: 'bg-gradient-to-b from-[#fff3f7] via-[#ffe8f0] to-[#ffdde9]',
    cardBorder: 'border-[#f9c9da]',
    ambientBg: 'bg-[radial-gradient(circle_at_50%_18%,#5a1e38_0%,#330f20_54%,#1b0611_100%)]',
    ink: 'text-[#521731]',
    inkMuted: 'text-[#84415f]',
    accent: 'bg-[#9b2c5e]',
    accentHover: 'hover:bg-[#82214d]',
    accentSoft: 'bg-[#fbd3e1]/80',
    hairline: 'border-[#f3bdd0]',
    swatch: 'bg-[#ffd8e6]',
  },
  cream: {
    label: 'Warm Pearl',
    cardBg: 'bg-gradient-to-b from-[#fcfaf7] via-[#f8f3ed] to-[#f2eae0]',
    cardBorder: 'border-[#e7d9c8]',
    ambientBg: 'bg-[radial-gradient(circle_at_50%_18%,#442f3e_0%,#251822_55%,#140c13_100%)]',
    ink: 'text-[#3b2533]',
    inkMuted: 'text-[#6d5162]',
    accent: 'bg-[#6d3b5c]',
    accentHover: 'hover:bg-[#592d4a]',
    accentSoft: 'bg-[#ecdfd1]/80',
    hairline: 'border-[#dfd0be]',
    swatch: 'bg-[#f4e8da]',
  },
};

export const DEFAULT_LETTER: ApologyLetter = {
  ownerId: 'public',
  recipientName: 'Khyathi nanna',
  senderName: 'Always yours',
  title: 'Khyathi nanna... I Have Something to Say 🥺',
  openingLine:
    'I have been thinking about you nonstop, and my heart hurts knowing I made you upset. Please read this slowly...',
  letterBody:
    "I'm really, truly sorry for letting you down and hurting your feelings. You are the softest, sweetest part of my days, and the last thing I ever want to do is be the reason your smile fades.\n\nNo excuses, no trying to brush it past — I know I was wrong, and I value us way too much to let my mistake sit between us.\n\nI miss your laugh, your voice, and the calm I feel when we're okay. Thank you for being patient with me, even when I make it hard.",
  promises: [
    'I will pause and truly listen before reacting, even in tough moments.',
    'I will never make you feel unheard or brush aside your feelings.',
    'I will keep earning your trust with actions, not just words.',
    'I owe you a tight hug, your favorite treat, and endless smiles.',
  ],
  forgivenessQuestion: 'So, Khyathi nanna... will you forgive me?',
  theme: 'lavender',
  responseChoice: 'pending',
  responseNote: '',
};
