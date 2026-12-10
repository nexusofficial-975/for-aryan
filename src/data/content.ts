import { assetUrl } from '../utils/assetUrl';

export interface MemoryItem {
  id: string;
  title: string;
  date?: string;
  /**
   * Relative URL from `public/`, e.g. '/assets/images/memories/memory-01.jpg'.
   * Leave empty string '' while awaiting Jiya's photo so the placeholder card renders cleanly without 404s.
   */
  image: string;
  /** Developer hint showing which file path will be used once Jiya supplies the photo */
  suggestedAssetPath: string;
  note: string;
  isPlaceholder: boolean;
  composition: 'editorial-left' | 'editorial-right' | 'panoramic' | 'framed-duo';
}

export interface SiteContent {
  recipientName: string;
  senderName: string;
  age: number;
  birthdayDate: string;
  lockScreen: {
    eyebrow: string;
    heading: string;
    prompt: string;
    passcode: string;
    errorMessage: string;
    disclaimer: string;
  };
  birthdayPage: {
    eyebrow: string;
    heading: string;
    subheading: string;
    messageTitle: string;
    messagePlaceholder: string[];
    isMessagePlaceholder: boolean;
    cakeSectionTitle: string;
    cakePromptInitial: string;
    cakePromptWish: string;
    cakePromptComplete: string;
  };
  memoriesPage: {
    eyebrow: string;
    heading: string;
    intro: string;
    memories: MemoryItem[];
  };
  finalMessagePage: {
    eyebrow: string;
    heading: string;
    paragraphs: string[];
    isPlaceholder: boolean;
    closingLine: string;
    signatureLine: string;
  };
  audio: {
    /** RUPOSH for the story, AIZO for the arcade, Ek Aisa for Memories. */
    bgmSrc: string;
    arcadeBgmSrc: string;
    memoriesBgmSrc: string;
    bgmLabel: string;
  };
}

export const SITE_CONTENT: SiteContent = {
  recipientName: 'Aryan',
  senderName: 'Jiya',
  age: 20,
  birthdayDate: 'December 11, 2026',

  lockScreen: {
    eyebrow: 'December 11, 2026',
    heading: 'For Aryan',
    prompt: 'Enter the secret phrase to open your birthday space.',
    passcode: 'itsmearyan',
    errorMessage: 'That did not match. Please try again.',
    disclaimer: 'A playful personal entrance created just for this celebration.',
  },

  birthdayPage: {
    eyebrow: 'December 11, 2026 · Turning 20',
    heading: 'Happy 20th Birthday, Aryan',
    subheading: 'A milestone chapter — twenty years, celebrated one stage at a time.',
    messageTitle: '',
    messagePlaceholder: [
      'May all your dreams come true,',
      'You deserve all the happiness in the world.',
      "I'm so grateful to have you in my life.",
      'Stay happy, always... ♡',
      'With love, Jiya',
    ],
    isMessagePlaceholder: false,
    cakeSectionTitle: 'Make Your Birthday Wish',
    cakePromptInitial: 'Tap any candle flame on the cake, or use the button below to blow them out.',
    cakePromptWish: 'The candles are out. Take a quiet moment and make your wish.',
    cakePromptComplete: 'Happy 20th! Your wish is set — the arcade awaits whenever you are ready.',
  },

  memoriesPage: {
    eyebrow: 'Moments & Memories',
    heading: 'Frames & Notes Along the Way',
    intro:
      'Scroll gently through each chapter — a few frames from the story so far, with room to add more.',
    memories: [
      {
        id: 'memory-01',
        title: '',
        date: 'A moment to keep',
        image: assetUrl('/assets/images/memories/memory-03.webp'),
        suggestedAssetPath: '/assets/images/memories/memory-03.webp',
        note: 'Thank you for being a part of my life. I cherish every moment with you. 💖 🎀',
        isPlaceholder: false,
        composition: 'editorial-left',
      },
      {
        id: 'memory-02',
        title: '',
        date: 'A moment to keep',
        image: assetUrl('/assets/images/memories/memory-02.webp'),
        suggestedAssetPath: '/assets/images/memories/memory-02.webp',
        note: 'Every laugh we\'ve shared, every silly joke, places where we hung out... They\'re all my favourite chapters... 💖 🎀',
        isPlaceholder: false,
        composition: 'editorial-right',
      },
      {
        id: 'memory-03',
        title: '',
        date: 'A moment to keep',
        image: assetUrl('/assets/images/memories/memory-01.webp'),
        suggestedAssetPath: '/assets/images/memories/memory-01.webp',
        note: 'The ordinary days turn out to be the ones we look back on most fondly... 💖 🎀',
        isPlaceholder: false,
        composition: 'panoramic',
      },
      {
        id: 'memory-04',
        title: '',
        date: 'A moment to keep',
        image: assetUrl('/assets/images/memories/memory-04.webp'),
        suggestedAssetPath: '/assets/images/memories/memory-04.webp',
        note: 'Because of you, life feels brighter, happier and complete... 💖 🎀',
        isPlaceholder: false,
        composition: 'framed-duo',
      },
      {
        id: 'memory-05',
        title: '',
        date: 'A moment to keep',
        image: assetUrl('/assets/images/memories/memory-05.webp'),
        suggestedAssetPath: '/assets/images/memories/memory-05.webp',
        note: 'Always be happy, keep smiling like this... You are my favourite. 💖 🎀',
        isPlaceholder: false,
        composition: 'editorial-left',
      },
    ],
  },

  finalMessagePage: {
    eyebrow: 'A Personal Letter',
    heading: 'For Your Twentieth Year',
    paragraphs: [
      'Happy birthday my fav person 💗💌',
      'Bagwan ji gives you all the happiness you deserve, all your dreams come true and you never lose that beautiful smile. Stay the same crazy, caring and amazing person you are.',
      'No matter how much we fight, tease each other or irritate one another, you\'ll always be a very special part of my life.',
      'To more memories, endless bakchodi, random outings and countless stories together. Happy Birthday once again, my favourite soul! ❤️✨',
      'And haan, don\'t ever change. You\'re one of my favourite people, always! 🧿',
    ],
    isPlaceholder: false,
    closingLine: 'With all my love, always.',
    signatureLine: 'Jiya 💗',
  },

  audio: {
    /** Plays from the lock screen through the birthday chapter. */
    bgmSrc: assetUrl('/assets/audio/ruposh.mp3'),
    /** Takes over for the whole arcade chapter, including during games. */
    arcadeBgmSrc: assetUrl('/assets/audio/aizo.mp3'),
    /** Switches in when the Memories chapter opens. */
    memoriesBgmSrc: assetUrl('/assets/audio/ek-aisa.mp3'),
    bgmLabel: 'Birthday Soundtrack',
  },
};
