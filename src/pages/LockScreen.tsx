import { useRef, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, ArrowRight } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { validatePasscode } from '../utils/stageLogic';
import { soundEngine } from '../utils/soundEngine';

interface LockScreenProps {
  onUnlock: () => void;
}

export function LockScreen({ onUnlock }: LockScreenProps) {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (unlocking) return;

    if (validatePasscode(passcode, SITE_CONTENT.lockScreen.passcode)) {
      setError(null);
      setUnlocking(true);
      soundEngine.playSfx('unlock');
      soundEngine.tryStartBgmOnUserGesture();

      window.setTimeout(() => {
        onUnlock();
      }, 700);
    } else {
      soundEngine.playSfx('error');
      setError(SITE_CONTENT.lockScreen.errorMessage);
      setPasscode('');
      inputRef.current?.focus();

      window.setTimeout(() => {
        setError(null);
        inputRef.current?.focus();
      }, 1200);
    }
  };

  return (
    <main
      data-stage="lock"
      className="flex min-h-screen flex-col items-center justify-center bg-[#172B4D] px-4 py-6 sm:px-6 sm:py-8"
    >
      <div className="w-full max-w-md surface-card p-6 sm:p-8 animate-soft-fade-in">
        <div className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#F3D299] uppercase mb-2">
          <Lock className="h-3 w-3" aria-hidden="true" />
          <span>{SITE_CONTENT.lockScreen.eyebrow}</span>
        </div>

        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {SITE_CONTENT.lockScreen.heading}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-white/90 sm:text-lg">
          {SITE_CONTENT.lockScreen.prompt}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="birthday-passcode" className="block text-sm font-medium text-white/80 mb-2">
              Secret Phrase
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                id="birthday-passcode"
                name="passcode"
                type={showPasscode ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError(null);
                }}
                autoComplete="off"
                autoFocus
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={error ? 'passcode-error' : undefined}
                placeholder="Enter phrase..."
                className="w-full rounded-xl border border-white/20 bg-[#132442] py-3.5 pr-12 pl-4 text-base text-white placeholder:text-white/60 transition-colors focus:border-[#F3D299] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D299]/40"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? 'Hide secret phrase' : 'Show secret phrase'}
                className="absolute top-1/2 right-3 min-h-11 min-w-11 -translate-y-1/2 rounded-lg p-2 text-white/65 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[#F3D299]"
              >
                {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error ? (
              <p
                id="passcode-error"
                role="alert"
                className="mt-1 text-xs font-medium text-[#F3D299] animate-soft-fade-in"
              >
                {error}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={unlocking}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F3D299] px-5 py-4 text-base font-semibold text-[#172B4D] transition-[transform,opacity,background-color] hover:bg-[#FBE3B3] active:scale-[0.98] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>{unlocking ? 'Opening Celebration…' : 'Unlock'}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        <p className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-white/60">
          {SITE_CONTENT.lockScreen.disclaimer}
        </p>
      </div>
    </main>
  );
}
