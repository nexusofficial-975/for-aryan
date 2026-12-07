import { useEffect, useState } from 'react';
import { Volume2, VolumeX, Music, Play, Pause, ArrowLeft } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

export type AppStage = 'lock' | 'birthday' | 'arcade' | 'memories' | 'message';

interface AudioBarProps {
  currentStage: AppStage;
  arcadeUnlocked: boolean;
  isPlayingGame: boolean;
  onNavigate: (stage: AppStage) => void;
  onBack?: () => void;
  backLabel?: string;
}

export function AudioBar({
  currentStage,
  arcadeUnlocked,
  isPlayingGame,
  onNavigate,
  onBack,
  backLabel,
}: AudioBarProps) {
  const [audioState, setAudioState] = useState(soundEngine.getState());

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setAudioState(soundEngine.getState());
    });
  }, []);

  if (currentStage === 'lock') {
    return (
      <div
        className="fixed top-4 right-4 z-40 flex items-center gap-2"
        style={{
          top: 'calc(1rem + env(safe-area-inset-top, 0px))',
          right: 'calc(1rem + env(safe-area-inset-right, 0px))',
        }}
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.toggleSfxMute();
          }}
          aria-label={audioState.sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/15 bg-[#0E1B33]/90 px-3 py-2 text-xs font-medium text-white/85 transition-colors hover:border-[#F3D299]/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D299]"
        >
          {audioState.sfxMuted ? <VolumeX className="h-3.5 w-3.5 text-[#F3D299]" /> : <Volume2 className="h-3.5 w-3.5 text-[#F3D299]" />}
          <span className="whitespace-nowrap">{audioState.sfxMuted ? 'SFX Off' : 'SFX On'}</span>
        </button>
      </div>
    );
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-white/10 bg-[#172B4D]/95 px-4 py-3 backdrop-blur-sm"
      style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))' }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        {/* Back button only - no tabs, no title */}
        {onBack && !isPlayingGame ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onBack();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#1F3863] min-h-11 px-2.5 py-1.5 text-xs font-medium text-white/90 transition-colors hover:border-[#F3D299]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D299] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel || 'Back'}</span>
          </button>
        ) : null}

        {/* Audio controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.toggleBgmPlay();
            }}
            disabled={!audioState.bgmAvailable}
            aria-label={
              !audioState.bgmAvailable
                ? 'Background music file not added yet'
                : audioState.bgmPlaying
                ? 'Pause background music'
                : 'Play background music'
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#1F3863] min-h-11 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#F3D299]/60 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D299] whitespace-nowrap shrink-0"
          >
            {audioState.bgmPlaying ? (
              <Pause className="h-3.5 w-3.5 text-[#F3D299]" />
            ) : (
              <Play className="h-3.5 w-3.5 text-[#F3D299]" />
            )}
            <span className="hidden sm:inline">
              {!audioState.bgmAvailable ? 'No Track' : audioState.bgmPlaying ? 'Pause' : 'Music'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.toggleSfxMute();
            }}
            aria-label={audioState.sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#1F3863] min-h-11 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#F3D299]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D299] whitespace-nowrap shrink-0"
          >
            {audioState.sfxMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-white/45" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#F3D299]" />
            )}
            <span>{audioState.sfxMuted ? 'SFX Off' : 'SFX On'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
