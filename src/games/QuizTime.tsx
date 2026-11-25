import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Heart, Check, X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "What is Aryan turning on December 11, 2026?",
    options: ['18', '19', '20', '21'],
    correctIndex: 2,
    explanation: 'Aryan is turning 20 — his twentieth birthday!',
  },
  {
    id: 2,
    question: "Who created this birthday experience for Aryan?",
    options: ['Aryan', 'Jiya', 'A friend', 'A cousin'],
    correctIndex: 1,
    explanation: 'Jiya crafted this special space just for Aryan.',
  },
  {
    id: 3,
    question: 'What is the secret phrase to unlock the celebration?',
    options: ['happybirthday', 'itsmearyan', 'aryan20', 'jiya20'],
    correctIndex: 1,
    explanation: 'The passcode is "itsmearyan" — playful and personal.',
  },
  {
    id: 4,
    question: 'How many mini-games are in the arcade?',
    options: ['2', '3', '4', '5'],
    correctIndex: 2,
    explanation: 'There are 3 games: Whack the Hamster, Quiz Time, and Memory Card Game.',
  },
  {
    id: 5,
    question: "What is the closing line of Jiya's letter?",
    options: [
      'Happy 20th Birthday, Aryan.',
      'Best wishes.',
      'See you soon.',
      'Love always.',
    ],
    correctIndex: 0,
    explanation: '"Happy 20th Birthday, Aryan." — straight from Jiya\'s heart.',
  },
];

const TIME_PER_QUESTION = 10;

interface QuizTimeProps {
  onComplete: (score: number) => void;
  onExit: () => void;
}

export function QuizTime({ onComplete, onExit }: QuizTimeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [phase, setPhase] = useState<'instructions' | 'playing' | 'complete'>('instructions');

  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const startQuiz = useCallback(() => {
    clearTimer();
    soundEngine.playSfx('click');
    setCurrentIndex(0);
    setScore(0);
    setSelectedIndex(null);
    setIsAnswered(false);
    setIsCorrect(false);
    setPhase('playing');
    setTimeLeft(TIME_PER_QUESTION);
  }, [clearTimer]);

  const nextQuestion = useCallback(() => {
    if (currentIndex >= QUESTIONS.length - 1) {
      clearTimer();
      setPhase('complete');
      soundEngine.playSfx('win');
      onComplete(score);
      return;
    }
    clearTimer();
    setCurrentIndex((prev) => prev + 1);
    setSelectedIndex(null);
    setIsAnswered(false);
    setIsCorrect(false);
    setTimeLeft(TIME_PER_QUESTION);
  }, [currentIndex, clearTimer, score, onComplete]);

  const selectAnswer = useCallback(
    (optionIndex: number) => {
      if (isAnswered) return;
      const question = QUESTIONS[currentIndex];
      const correct = optionIndex === question.correctIndex;
      setIsAnswered(true);
      setIsCorrect(correct);
      setSelectedIndex(optionIndex);

      if (correct) {
        setScore((prev) => prev + 10);
        soundEngine.playSfx('win');
      } else {
        soundEngine.playSfx('error');
      }

      clearTimer();
      setTimeout(() => {
        nextQuestion();
      }, 1500);
    },
    [currentIndex, isAnswered, clearTimer, nextQuestion]
  );

  useEffect(() => {
    if (phase !== 'playing' || isAnswered) return;
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setIsAnswered(true);
          setIsCorrect(false);
          setTimeout(() => nextQuestion(), 1000);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearTimer();
  }, [phase, isAnswered, clearTimer, nextQuestion]);

  const question = QUESTIONS[currentIndex];
  const progress = ((currentIndex + 1) / QUESTIONS.length) * 100;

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
          <li>1. Read each question carefully and pick the right answer.</li>
          <li>2. You have 10 seconds per question.</li>
          <li>3. Answer all 5 questions to complete the quiz.</li>
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startQuiz}
            className="btn-gold inline-flex items-center gap-2 hover-lift"
          >
            <Play className="h-4 w-4" />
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
    const percentage = Math.round((score / (QUESTIONS.length * 10)) * 100);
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
          {percentage}% correct — {percentage >= 80 ? 'Aryan would be proud!' : 'Almost perfect!'}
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
        <div className="space-y-2">
          {question.options.map((option, idx) => {
            const isSelected = selectedIndex === idx;
            const isCorrect = idx === question.correctIndex;
            const showResult = isAnswered && (isSelected || isCorrect);
            const isWrong = isSelected && !isCorrect;
            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => selectAnswer(idx)}
                className={`w-full text-left px-5 py-4 rounded-xl border transition-[transform,opacity,border-color,background-color] duration-300 ${
                  isAnswered
                    ? isCorrect
                      ? 'border-[#F3D299] bg-[#F3D299]/20 text-white'
                      : isWrong
                      ? 'border-[#FF7A18] bg-[#FF7A18]/10 text-white'
                      : 'border-white/15 bg-[#172B4D] text-white/80'
                    : 'border-white/15 bg-[#1F3863] text-white hover:border-[#F3D299]/50 hover:bg-[#29487D] hover-lift'
                }`}
              >
                {showResult && isCorrect && <Check className="w-4 h-4 mr-2" />}
                {showResult && isWrong && <X className="w-4 h-4 mr-2" />}
                {option}
              </button>
            );
          })}
        </div>
        {isAnswered && question.explanation && (
          <p className="mt-3 text-sm text-[#FBE3B3] animate-soft-fade-in">
            {isCorrect ? 'Correct! ' : 'Wrong answer. '}{question.explanation}
          </p>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs font-medium text-white/70 tabular-nums">
          {timeLeft}s
        </span>
        {isAnswered ? (
          <span className="text-xs font-medium text-[#F3D299]">
            Next question…
          </span>
        ) : null}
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
