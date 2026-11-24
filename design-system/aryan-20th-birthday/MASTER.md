# aryan's 20th birthday experience — design system

**status:** source of truth  
**style:** angelcore × cloud-trance (ethereal/divine primary, hyperpop accent)  
**palette rule:** 60-30-10 (60% navy void, 30% dusty pink, 10% gold/amber accent)  
**mood:** clean, simple, professional, heart-touching, beautiful, premium  
**not a web game:** no arcade energy, no chaotic bursts, no playful shaking. editorial, quiet, emotional.

---

## 1. color palette (locked 60-30-10)

### 60% — navy void (dominant)
| token | hex | usage |
|-------|-----|-------|
| `--navy-void` | `#0e1b33` | app shell, deepest backgrounds |
| `--navy-deep` | `#172b4d` | primary pages, sections, hero backgrounds |
| `--navy-card` | `#1f3863` | cards, modals, raised surfaces |
| `--navy-elevated` | `#29487d` | hover states, borders, subtle dividers |

### 30% — dusty pink (secondary)
| token | hex | usage |
|-------|-----|-------|
| `--pink-primary` | `#d98da3` | primary ctas, active states, brand highlights |
| `--pink-secondary` | `#e4aab9` | secondary text, soft accents, disabled states |
| `--pink-tint` | `#f8e8ed` | light pink backgrounds, subtle fills |

### 10% — gold / amber / bone (accent — confined to this band only)
| token | hex | usage |
|-------|-----|-------|
| `--gold-warm` | `#f3d299` | warm glow, sparks, micro-indicators |
| `--gold-molten` | `#FFE771` | divine accent, candle flame, key moments |
| `--ember` | `#ff7a18` | ember orange, single-point warmth |
| `--bone` | `#f4f1ea` | off-white text, bright surfaces |

### semantic aliases (used in components, never raw hex)
| alias | maps to | usage |
|-------|---------|-------|
| `--bg-primary` | `--navy-deep` | main page background |
| `--bg-surface` | `--navy-card` | card / modal background |
| `--bg-surface-hover` | `--navy-elevated` | hovered surfaces |
| `--text-primary` | `#ffffff` | primary body text |
| `--text-secondary` | `--pink-secondary` | secondary / muted text |
| `--text-accent` | `--pink-primary` | accent text, links |
| `--text-gold` | `--gold-warm` | gold text, micro-copy |
| `--border` | `--navy-elevated` | borders, dividers |
| `--accent-primary` | `--pink-primary` | primary buttons, active indicators |
| `--accent-gold` | `--gold-molten` | gold accents, hearts, sparks |

**rule:** gold (`--gold-molten`, `--ember`) and iridescent accents live **only** inside the 10% band. never in 60% or 30% areas.

---

## 2. typography

| role | font | size | weight | usage |
|------|------|------|--------|-------|
| display | playfair display | 3rem–5rem | 600–700 | headings, section titles |
| body | plus jakarta sans | 1rem | 400–500 | paragraphs, ui copy |
| mono | jetbrains mono | 0.875rem | 500 | numbers, passcode, counts, dates |
| small | plus jakarta sans | 0.75rem | 400 | captions, labels, helper text |

**line-height:** 1.5 for body, 1.08–1.2 for display headings  
**letter-spacing:** tight on display (`-0.02em`), normal on body  
**text wrap:** `balance` on long headings for clean line breaks

---

## 3. spacing scale

| token | value | usage |
|-------|-------|-------|
| `--space-1` | 0.25rem (4px) | tight internal padding |
| `--space-2` | 0.5rem (8px) | component gaps, icon spacing |
| `--space-3` | 0.75rem (12px) | small section gaps |
| `--space-4` | 1rem (16px) | standard padding, card inner |
| `--space-6` | 1.5rem (24px) | section spacing |
| `--space-8` | 2rem (32px) | major section breaks |
| `--space-12` | 3rem (48px) | hero vertical rhythm |

**rule:** generous whitespace. no cluttered screens. one clear focal point per view.

---

## 4. border radius & shadows

| token | value | usage |
|-------|-------|-------|
| `--radius-sm` | 0.5rem | small buttons, chips |
| `--radius-md` | 1rem | cards, inputs |
| `--radius-lg` | 1.5rem | modals, large panels |
| `--radius-xl` | 2rem | full-page containers |

| shadow | value | usage |
|--------|-------|-------|
| `--shadow-soft` | `0 4px 20px rgba(0,0,0,0.3)` | cards, subtle elevation |
| `--shadow-deep` | `0 8px 40px rgba(0,0,0,0.4)` | modals, overlays |
| `--shadow-glow` | `0 0 30px rgba(255, 215, 0, 0.15)` | pink accent glow |

---

## 5. motion & animation (premium, not game-like)

### principles
- **slow, floating, weightless** — drift, slow push, slow orbit
- **one accent per section** — never competing colors in motion
- **symmetrical enter/exit** — things leave the way they entered
- **reduced motion respected** — `prefers-reduced-motion` disables translation/scale, keeps opacity/color
- **no game energy** — no shaking, no bursting confetti on every tap, no chaotic particles

### easing & duration
| motion type | easing | duration |
|-------------|--------|----------|
| page/stage enter | `cubic-bezier(0.16, 1, 0.3, 1)` | 450ms |
| scroll form/deform | smoothstep (`t*t*(3-2t)`) | 600ms (scroll-driven) |
| button press | `ease-out` | 100–150ms |
| candle flame flicker | `ease-in-out` | 1.2s (infinite, subtle) |
| heart particle drift | `linear` | 4–6s (slow, floating) |
| modal open/close | `cubic-bezier(0.23, 1, 0.32, 1)` | 300ms |

### scroll form / deform (preserved feature)
- scroll down → form (progress 0 → 1)
- scroll up → deform (progress 1 → 0)
- stable when scrolling stops
- directions: `up`, `left`, `right`, `scale`
- transforms use `translate3d` + `scale` only (composite-friendly)
- opacity: `0.18 → 1` as progress goes `0 → 1`
- under reduced motion: progress = 1 immediately, no transform

---

## 6. hearts & ambient emoji flow

hearts and emojis are **ambient decoration only** — never ui controls, never distracting from reading.

### selected emojis
| emoji | role | frequency |
|-------|------|-----------|
| `❤️` | primary heart (red/pink accent) | rare, key moments |
| `🤍` | white heart (navy background) | occasional, soft |
| `💖` | sparkling heart (gold accent) | very rare, celebratory |
| `✨` | sparkle (accent glow) | occasional, subtle |
| `🕊️` | dove (peace, ascension) | rare, final message section |

### behavior
- float upward slowly (4–6s duration)
- drift horizontally with gentle sine wave
- fade in at bottom, fade out at top
- max 3–5 particles on screen at once
- disabled under `prefers-reduced-motion`
- colors: `--pink-primary`, `--gold-warm`, `--bone` only

---

## 7. component specifications

### lock screen
- centered card, `--radius-xl`, `--shadow-deep`
- passcode input: `--radius-md`, border `--border`, focus ring `--pink-primary`
- unlock button: `--accent-primary` background, `--navy-deep` text
- error state: shake removed, replaced with subtle slide + `--pink-primary` border flash
- show/hide toggle: icon button with `--text-secondary`

### birthday page
- hero: display heading, milestone strip (3 columns), no game energy
- opening message: scroll-form block, white card on navy, editorial typography
- cake section: premium styling, candle glow warm (`--gold-molten`), smoke subtle
- phase transitions: lit → blown → wished, smooth crossfade, no jarring cuts

### arcade page
- game cards: `--radius-lg`, `--border`, hover border `--pink-primary`
- progress counter: mono font, `--text-accent`
- continue gate: locked state subtle, unlocked state `--accent-primary`
- no game-like chaos in the gallery itself

### memories page
- **photo frames (filled):** `--radius-xl`, `--shadow-soft`, object-cover, lazy load
- **placeholder frames (empty):** `--radius-xl`, dashed `--border` in `--pink-secondary`, soft glow, suggested path label in mono
- every frame — filled or empty — gets equal premium treatment
- scroll-form chapters, editorial layout, left/right alternation

### final message page
- editorial letter, max 66ch reading measure
- `--bg-surface` card, `--shadow-deep`
- closing line: display font, `--text-accent`
- signature: `--text-secondary`, smaller

### audio bar
- sticky header, `--bg-primary` with 95% opacity
- stage navigation: active state `--text-accent` with underline, inactive `--text-secondary`
- bgm/sfx controls: icon buttons, `--radius-sm`, subtle backgrounds
- mobile strip: 5 items max, predictable back behavior

### games (ui only — logic frozen)
- all four games keep `stagelogic.ts` functions untouched
- ui restyled: premium cards, `--radius-lg`, `--shadow-soft`, `--accent-primary` ctas
- no shaking, no chaotic particles, no game-like urgency
- whackhamster: gentle burrow pop-up, subtle hit badge
- clawmachine: smooth gantry movement, plushie shelf clean
- dontblink: signal panel color transition smooth, no harsh flashes
- pinatablast: impact swing subtle, spark particles restrained

---

## 8. accessibility rules (non-negotiable)

| rule | implementation |
|------|---------------|
| contrast | 4.5:1 minimum on all text |
| focus rings | visible `--pink-primary` outline-2 on all interactive elements |
| touch targets | 44×44px minimum on all buttons and inputs |
| keyboard nav | all functions reachable via tab/enter/space |
| aria labels | all icon buttons (cake candles, audio, passcode toggle) |
| reduced motion | `prefers-reduced-motion` disables translation/scale/particles |
| screen readers | `aria-hidden="true"` on decorative hearts and sparkles |

---

## 9. what is frozen (not changed)

| file | reason |
|------|--------|
| `src/utils/stagelogic.ts` | pure business logic — passcode, game math, scroll formation |
| `src/utils/soundengine.ts` | web audio api engine — sfx, bgm, mute state |
| `src/data/content.ts` | jiya's content entry points and schema |
| `src/data/games.ts` | game metadata and `gameid` types |
| `src/pages/*` structure | page components exist, but internals redesigned |
| `index.html`, `vite.config.ts`, `tsconfig.json` | build config — untouched |
| `.env.example` | environment variables — untouched |

---

## 10. implementation order (suggested)

1. `src/index.css` — theme tokens (colors, typography, spacing, motion)
2. `src/pages/lockscreen.tsx` — first user touchpoint
3. `src/pages/birthdaypage.tsx` — hero + cake section
4. `src/pages/arcadepage.tsx` — game gallery
5. `src/pages/memoriespage.tsx` — photo frames (filled + empty)
6. `src/pages/finalmessagepage.tsx` — editorial letter
7. `src/components/common/audiobar.tsx` — sticky nav
8. `src/games/*` — restyle all four (logic frozen)
9. `src/components/cake/cake3dscene.tsx` — premium 3d styling
10. ambient heart/emoji layer (global overlay)

---

**next:** implement starting with `src/index.css` theme tokens, then lockscreen.
