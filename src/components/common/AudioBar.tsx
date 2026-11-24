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
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.toggleSfxMute();
          }}
          aria-label={audioState.sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0E1B33]/90 px-3 py-2 text-xs font-medium text-white/85 transition-colors hover:border-[#D98DA3]/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98DA3]"
        >
          {audioState.sfxMuted ? <VolumeX className="h-3.5 w-3.5 text-[#D98DA3]" /> : <Volume2 className="h-3.5 w-3.5 text-[#D98DA3]" />}
          <span className="whitespace-nowrap">{audioState.sfxMuted ? 'SFX Off' : 'SFX On'}</span>
        </button>
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#172B4D]/95 backdrop-blur-sm px-4 py-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        {/* Back button only - no tabs, no title */}
        {onBack && !isPlayingGame ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onBack();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#1F3863] px-2.5 py-1.5 text-xs font-medium text-white/90 transition-colors hover:border-[#D98DA3]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98DA3] whitespace-nowrap shrink-0"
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#1F3863] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#D98DA3]/60 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98DA3] whitespace-nowrap shrink-0"
          >
            {audioState.bgmPlaying ? (
              <Pause className="h-3.5 w-3.5 text-[#D98DA3]" />
            ) : (
              <Play className="h-3.5 w-3.5 text-[#D98DA3]" />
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
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#1F3863] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#D98DA3]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98DA3] whitespace-nowrap shrink-0"
          >
            {audioState.sfxMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-white/45" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#D98DA3]" />
            )}
            <span>{audioState.sfxMuted ? 'SFX Off' : 'SFX On'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
