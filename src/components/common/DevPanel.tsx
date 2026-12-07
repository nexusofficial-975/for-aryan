import { useState, type FormEvent } from 'react';
import { Code2, X } from 'lucide-react';
import type { AppStage } from './AudioBar';

interface DevPanelProps {
  enabled: boolean;
  onEnable: () => void;
  onDisable: () => void;
  onGoTo: (stage: AppStage) => void;
}

const DEV_PASSWORD = 'itsmekartick';

const STAGES: { id: AppStage; label: string }[] = [
  { id: 'lock', label: 'Lock' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'memories', label: 'Memories' },
  { id: 'message', label: 'Final Message' },
];

export function DevPanel({ enabled, onEnable, onDisable, onGoTo }: DevPanelProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (value.trim().toLowerCase() === DEV_PASSWORD) {
      setError(false);
      setValue('');
      onEnable();
    } else {
      setError(true);
      setValue('');
    }
  };

  return (
    <div
      className="fixed bottom-3 left-3 z-[60] flex flex-col items-start gap-2"
      style={{
        bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
        left: 'calc(0.75rem + env(safe-area-inset-left, 0px))',
      }}
    >
      {open ? (
        <div className="w-56 rounded-xl border border-white/15 bg-[#0E1B33]/95 p-3 shadow-2xl backdrop-blur-sm">
          {enabled ? (
            <>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.18em] text-[#F3D299] uppercase">
                  Dev mode on
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close dev panel"
                  className="min-h-11 min-w-11 rounded p-0.5 text-white/60 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F3D299]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {STAGES.map((stage) => (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => onGoTo(stage.id)}
                    className="min-h-11 rounded-lg border border-white/15 bg-[#1F3863] px-2 py-1.5 text-[11px] font-medium text-white hover:border-[#F3D299]/60 focus-visible:outline-2 focus-visible:outline-[#F3D299]"
                  >
                    {stage.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onDisable}
                className="mt-2 min-h-11 w-full rounded-lg border border-white/15 px-2 py-1.5 text-[11px] text-white/70 hover:text-white focus-visible:outline-2 focus-visible:outline-[#F3D299]"
              >
                Exit dev mode
              </button>
            </>
          ) : (
            <form onSubmit={handleSubmit}>
              <label htmlFor="dev-password" className="block text-[10px] font-semibold tracking-[0.18em] text-[#F3D299] uppercase">
                Dev access
              </label>
              <input
                id="dev-password"
                type="password"
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setError(false);
                }}
                placeholder="Dev key"
                autoComplete="off"
                className="mt-2 min-h-11 w-full rounded-lg border border-white/20 bg-[#132442] px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 focus:border-[#F3D299] focus:outline-none"
              />
              {error ? <p className="mt-1 text-[10px] text-[#FFB24D]">Wrong dev key</p> : null}
              <button
                type="submit"
                className="mt-2 min-h-11 w-full rounded-lg bg-[#F3D299] px-2 py-1.5 text-[11px] font-semibold text-[#172B4D] hover:bg-[#FBE3B3] focus-visible:outline-2 focus-visible:outline-[#F3D299]"
              >
                Enable
              </button>
            </form>
          )}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={enabled ? 'Open dev navigation' : 'Open dev access'}
        className={`inline-flex min-h-11 min-w-11 items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold tracking-wider focus-visible:outline-2 focus-visible:outline-[#F3D299] ${
          enabled
            ? 'border-[#F3D299]/60 bg-[#F3D299]/15 text-[#F3D299]'
            : 'border-white/10 bg-[#0E1B33]/70 text-white/40 hover:text-white/70'
        }`}
      >
        <Code2 className="h-3 w-3" />
        DEV
      </button>
    </div>
  );
}
