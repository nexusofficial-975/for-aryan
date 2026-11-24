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
    /**
     * Place Jiya's chosen soundtrack at `public/assets/audio/background-music.mp3`
     * or update this path to match the local audio filename.
     */
    bgmSrc: string;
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
    messageTitle: 'A Note to Begin',
    messagePlaceholder: [
      '[Placeholder — Replace with Jiya’s opening birthday note for Aryan.]',
      'This space is reserved for Jiya’s personal birthday greeting before you blow out the candles and step into the arcade.',
    ],
    isMessagePlaceholder: true,
    cakeSectionTitle: 'Make Your Birthday Wish',
    cakePromptInitial: 'Tap any candle flame on the cake, or use the button below to blow them out.',
    cakePromptWish: 'The candles are out. Take a quiet moment and make your wish.',
    cakePromptComplete: 'Happy 20th! Your wish is set — the arcade awaits whenever you are ready.',
  },

  memoriesPage: {
    eyebrow: 'Moments & Memories',
    heading: 'Frames & Notes Along the Way',
    intro:
      'Scroll gently through each chapter. Every frame and note below is structured as a placeholder ready for Jiya’s personal photographs and reflections.',
    memories: [
      {
        id: 'memory-01',
        title: 'Memory One — [Placeholder Title]',
        date: 'Optional Date',
        image: '',
        suggestedAssetPath: '/assets/images/memories/memory-01.jpg',
        note: '[Placeholder — Jiya will add her personal note describing this photograph and how she felt in this moment.]',
        isPlaceholder: true,
        composition: 'editorial-left',
      },
      {
        id: 'memory-02',
        title: 'Memory Two — [Placeholder Title]',
        date: 'Optional Date',
        image: '',
        suggestedAssetPath: '/assets/images/memories/memory-02.jpg',
        note: '[Placeholder — Jiya will add a cherished moment or shared photograph here along with her memory note.]',
        isPlaceholder: true,
        composition: 'editorial-right',
      },
      {
        id: 'memory-03',
        title: 'Memory Three — [Placeholder Title]',
        date: 'Optional Date',
        image: '',
        suggestedAssetPath: '/assets/images/memories/memory-03.jpg',
        note: '[Placeholder — Space for another photograph and the story behind why this day mattered.]',
        isPlaceholder: true,
        composition: 'panoramic',
      },
      {
        id: 'memory-04',
        title: 'Memory Four — [Placeholder Title]',
        date: 'Optional Date',
        image: '',
        suggestedAssetPath: '/assets/images/memories/memory-04.jpg',
        note: '[Placeholder — Add, remove, or reorder entries freely inside src/data/content.ts without modifying page components.]',
        isPlaceholder: true,
        composition: 'framed-duo',
      },
    ],
  },

  finalMessagePage: {
    eyebrow: 'A Personal Letter',
    heading: 'For Your Twentieth Year',
    paragraphs: [
      '[Placeholder — Jiya’s final personal birthday message for Aryan will be placed here.]',
      '[Placeholder — Update the `finalMessagePage.paragraphs` array in `src/data/content.ts` with Jiya’s exact words. The layout is tuned for comfortable reading measure and calm, uninterrupted focus.]',
      '[Placeholder — Add as many paragraphs as Jiya wishes; spacing and typography will adapt naturally.]',
    ],
    isPlaceholder: true,
    closingLine: 'Happy 20th Birthday, Aryan.',
    signatureLine: 'With love, Jiya (Placeholder Signature)',
  },

  audio: {
    bgmSrc: '/assets/audio/background-music.mp3',
    bgmLabel: 'Birthday Soundtrack',
  },
};
