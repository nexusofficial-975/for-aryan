import { useCallback, useRef, useState } from 'react';
import { ArrowLeft, Heart, RotateCcw, Send } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xzegdzgg';

interface QuizQuestion {
  id: number;
  question: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'How well do you know me?',
  },
  {
    id: 2,
    question: "What's our funniest memory?",
  },
  {
    id: 3,
    question: "Who is the bigger foodie? 🍕",
  },
  {
    id: 4,
    question: "What's one thing about you that you think someone might secretly find really special?",
  },
];

const POINTS_PER_ANSWER = 10;

interface QuizTimeProps {
  onComplete: (score: number) => void;
  onExit: () => void;
}

export function QuizTime({ onComplete, onExit }: QuizTimeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<string[]>(['', '', '', '']);
  const [phase, setPhase] = useState<'instructions' | 'playing' | 'complete'>('instructions');
  const [submitted, setSubmitted] = useState(false);

  const answerRefs = useRef<(HTMLTextAreaElement | null)[]>([null, null, null, null]);

  const startQuiz = useCallback(() => {
    soundEngine.playSfx('click');
    setCurrentIndex(0);
    setScore(0);
    setAnswers(['', '', '', '']);
    setSubmitted(false);
    setPhase('playing');
  }, []);

  const [submitting, setSubmitting] = useState(false);

  const sendToFormspree = useCallback(async (allAnswers: string[]) => {
    try {
      const body = {
        'How well do you know me?': allAnswers[0],
        "What's our funniest memory?": allAnswers[1],
        'Who is the bigger foodie? 🍕': allAnswers[2],
        "What's one thing about you that you think someone might secretly find really special?": allAnswers[3],
        _replyto: 'ffkartick53@gmail.com',
      };
      await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      // Silently fail — don't block the user experience
    }
  }, []);

  const handleSubmit = useCallback(() => {
    if (answers[currentIndex].trim() === '') return;
    soundEngine.playSfx('win');
    setScore((prev) => prev + POINTS_PER_ANSWER);
    setSubmitted(true);

    // Auto-advance after a short pause
    setTimeout(() => {
      if (currentIndex >= QUESTIONS.length - 1) {
        setSubmitting(true);
        // Send all three answers to Formspree
        sendToFormspree(answers).finally(() => {
          setSubmitting(false);
          setPhase('complete');
          soundEngine.playSfx('win');
          onComplete(score + POINTS_PER_ANSWER);
        });
      } else {
        setCurrentIndex((prev) => prev + 1);
        setSubmitted(false);
      }
    }, 1200);
  }, [answers, currentIndex, score, onComplete, sendToFormspree]);

  const handleAnswerChange = useCallback((idx: number, value: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = value;
      return next;
    });
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>, idx: number) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  if (phase === 'instructions') {
    return (
      <div className="mx-auto max-w-xl surface-card p-6 sm:p-8 animate-page-enter">
        <div className="flex items-center gap-3 text-xs font-medium tracking-widest text-[#F3D299] uppercase mb-2 animate-shimmer">
          <span className="w-8 h-8 rounded-full bg-[#F3D299]/20 flex items-center justify-center text-[#172B4D] text-xs font-bold">
            02
          </span>
          <span>Quiz</span>
        </div>
        <h2 className="mt-2 font-display text-3xl font-semibold text-white">
          Quiz Time
        </h2>
        <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-white/85">
          <li>1. Three open-ended questions — no right or wrong answers.</li>
          <li>2. Take your time, no timer.</li>
          <li>3. Each answer earns 10 points.</li>
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startQuiz}
            className="btn-gold inline-flex items-center gap-2 hover-lift"
          >
            <Heart className="h-4 w-4" />
            <span>Start Quiz</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onExit();
            }}
            className="btn-ghost inline-flex items-center gap-2 hover-lift"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Arcade</span>
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'complete') {
    const percentage = Math.round((score / (QUESTIONS.length * POINTS_PER_ANSWER)) * 100);
    return (
      <div className="mx-auto max-w-xl surface-card p-6 sm:p-8 text-center animate-page-enter">
        <Heart className="mb-3 w-12 h-12 text-[#F3D299] animate-heart-beat" />
        <h2 className="font-display text-3xl font-semibold text-white">
          Quiz Complete!
        </h2>
        <p className="mt-2 text-xl text-white/90">
          You scored <span className="text-[#F3D299] font-bold">{score}</span> points
        </p>
        <p className="mt-1 text-sm text-white/75">
          {percentage}% — every answer was perfect!
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={startQuiz}
            className="btn-gold inline-flex items-center gap-2 hover-lift"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onExit();
            }}
            className="btn-ghost inline-flex items-center gap-2 hover-lift"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Arcade</span>
          </button>
        </div>
      </div>
    );
  }

  const question = QUESTIONS[currentIndex];
  const progress = ((currentIndex + 1) / QUESTIONS.length) * 100;
  const isLast = currentIndex === QUESTIONS.length - 1;

  return (
    <div className="mx-auto max-w-xl surface-card p-4 sm:p-6 animate-page-enter">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3 animate-soft-fade-in">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Quiz Time</h2>
          <p className="text-xs text-white/65">
            Question {currentIndex + 1} of {QUESTIONS.length}
          </p>
        </div>
        <div className="text-right tabular-nums">
          <span className="block text-[11px] font-medium tracking-wider text-white/60 uppercase">
            Score
          </span>
          <span className="font-mono text-2xl font-semibold text-[#F3D299]">{score}</span>
        </div>
        <div className="w-full h-1.5 mt-2 bg-[#0E1B33] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#F3D299] transition-[width] duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 p-4 bg-[#132442] rounded-xl border border-white/10 glass-card">
        <p className="font-display text-xl font-semibold text-white mb-4">
          {question.question}
        </p>

        <div className="flex flex-col gap-3">
          <textarea
            ref={(el) => {
              answerRefs.current[currentIndex] = el;
            }}
            value={answers[currentIndex]}
            onChange={(e) => handleAnswerChange(currentIndex, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, currentIndex)}
            placeholder="Type your answer here…"
            disabled={submitted || submitting}
            className="w-full min-h-[120px] p-4 rounded-xl border border-white/15 bg-[#172B4D] text-white placeholder:text-white/40 focus:outline-none focus:border-[#F3D299]/50 resize-none transition-[border-color] duration-200"
            style={{ fontFamily: 'inherit', fontSize: '1rem', lineHeight: '1.6' }}
          />

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitted || submitting || answers[currentIndex].trim() === ''}
            className="w-full btn-gold inline-flex items-center justify-center gap-2 hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="h-4 w-4" />
            <span>{submitted ? (isLast ? 'Submitting…' : 'Saved!') : 'Submit Answer'}</span>
          </button>

          {submitted && !submitting && (
            <div className="flex items-center gap-2 text-sm text-[#F3D299] animate-soft-fade-in">
              <Heart className="w-4 h-4" />
              <span>Saved! +{POINTS_PER_ANSWER} points</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs font-medium text-white/70">
          {submitted ? (isLast ? 'Quiz complete…' : 'Next question…') : 'Press Enter or tap Submit'}
        </span>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playSfx('click');
            onExit();
          }}
          className="text-xs font-medium text-white/65 underline-offset-4 hover:text-white hover:underline"
        >
          Exit to Arcade
        </button>
      </div>
    </div>
  );
}