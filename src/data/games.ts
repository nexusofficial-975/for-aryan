export type GameId = 'whack' | 'quiz' | 'memory';

export interface GameMeta {
  id: GameId;
  number: string;
  title: string;
  tagline: string;
  instructions: string[];
  accentLabel: string;
}

export const ARCADE_GAMES: GameMeta[] = [
  {
    id: 'whack',
    number: '01',
    title: 'Whack the Hamster',
    tagline: 'Quick reflexes across nine cozy burrows.',
    instructions: [
      'Tap or click a hamster once while it is above ground to score +10 points.',
      'Missing a burrow or tapping an empty hole awards zero points.',
      'Score as high as you can in 25 seconds.',
    ],
    accentLabel: '25s Timed Round',
  },
  {
    id: 'quiz',
    number: '02',
    title: 'Quiz Time',
    tagline: 'How well do you know Aryan and Jiya?',
    instructions: [
      'Read each question carefully and pick the right answer.',
      'You have 10 seconds per question.',
      'Answer all 5 questions to complete the quiz.',
    ],
    accentLabel: '4 Questions',
  },
  {
    id: 'memory',
    number: '03',
    title: 'Memory Card Game',
    tagline: 'Find matching pairs of hearts and memories.',
    instructions: [
      'Flip two cards at a time to find matching pairs.',
      'Remember where each card is to match them faster.',
      'Clear all pairs to win.',
    ],
    accentLabel: 'Match Pairs',
  },
];
