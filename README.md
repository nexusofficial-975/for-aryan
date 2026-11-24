# Aryan's 20th Birthday Experience

## Credits

- 3D cake model: **Fruit Cake Draft** by **Rixael** — [Sketchfab](https://sketchfab.com/3d-models/fruit-cake-draft-f0a6f98137364c0ca5b95880d8c32b0d) — CC BY.

A multi-stage, client-side interactive birthday website designed for **Aryan** (turning 20 on **December 11, 2026**), structured so **Jiya** can drop in her personal photographs, memory notes, final birthday letter, and background music from one central configuration file.

---

## Experience Flow

1. **Password Lock Screen** — Playful entrance (`itsmearyan`) with show/hide toggle, keyboard Enter support, and clear error feedback.
2. **Birthday Celebration** — Greeting for Aryan's 20th, scroll-driven forming/deforming message block, and an interactive Three.js 3D birthday cake (with a graceful 2D SVG fallback if WebGL is unavailable). Tap the candles or "Blow out candles" -> "Make a wish" -> "Wish made" -> confetti celebration.
3. **Mini Arcade** — Four playable games:
   - **01. Whack the Hamster** (25s timed burrow reflex game)
   - **02. Claw Machine** (moveable gantry + 3 grab attempts)
   - **03. Don't Blink!** (millisecond reaction test across 3 rounds)
   - **04. Piñata Blast** (rapid tap/click combo celebration)
   Playing all four games at least once unlocks **Continue to Memories**. All games remain freely replayable.
4. **Moments & Memories** — Scroll-driven forming/deforming storytelling chapters with resilient fallback frames so missing photos never show broken image icons.
5. **Final Personal Message** — Calm editorial letter view closing with `"Happy 20th Birthday, Aryan."`

---

## Adding Jiya's Personal Content

All text, memories, and asset paths live in **`src/data/content.ts`**.

### 1. Adding Jiya's Photographs
1. Place optimized `.jpg` or `.webp` photos inside:
   `public/assets/images/memories/` (for example: `memory-01.jpg`, `memory-02.jpg`, etc.).
2. Open `src/data/content.ts` and find `memoriesPage.memories`.
3. Update each memory item's `image` field from `''` to its public path:
   ```ts
   {
     id: 'memory-01',
     title: 'Late Night Coffee',
     date: 'October 2025', // optional
     image: '/assets/images/memories/memory-01.jpg',
     suggestedAssetPath: '/assets/images/memories/memory-01.jpg',
     note: 'Jiya’s personal note describing how she felt in this moment.',
     isPlaceholder: false,
     composition: 'editorial-left',
   }
   ```
4. You can add, remove, or reorder memory entries in that array without touching any React components.

### 2. Adding Jiya's Birthday Note & Final Personal Message
Open `src/data/content.ts`:
- **Opening Birthday Message** (`birthdayPage.messagePlaceholder`): Replace the placeholder strings with Jiya's opening note and set `isMessagePlaceholder: false`.
- **Final Personal Letter** (`finalMessagePage.paragraphs`): Replace the placeholder strings with Jiya's personal letter paragraphs, update `closingLine` / `signatureLine` if desired, and set `isPlaceholder: false`.

### 3. Adding Background Music
1. Place Jiya's chosen MP3 file at:
   `public/assets/audio/background-music.mp3`
2. (Optional) If you use a different filename (e.g. `.mp3`, `.ogg`, `.m4a`), update `audio.bgmSrc` in `src/data/content.ts`.
3. Visitors can play, pause, or mute the music and sound effects anytime from the top control bar. If no audio file is present, the site runs smoothly without errors.

---

## Local Development & Production Build

### Prerequisites
- Node.js 20+ and npm

### Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

### Run Logic Unit Tests
```bash
npx --yes tsx --test src/utils/stageLogic.test.ts
```

### Build Production Bundle (Static ZIP-Ready)
```bash
npm run build
```
The static production site will be generated in `dist/`, ready to host or package.
