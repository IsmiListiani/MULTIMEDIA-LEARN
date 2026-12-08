import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS } from '../data/multimediaData';
import type { QuizAttempt, QuizCategory, UserProgressState } from '../types/app';
import { computeQuizResult, getLevelFromXp } from '../utils/learningLogic';
import {
  playAchievementFx,
  playClickFx,
  playQuizCompleteFx,
  playQuizCorrectFx,
  playQuizLowEvalFx,
  playQuizWrongFx,
  unlockAudioContext,
} from '../utils/soundFx';
import { AnimatedCounter, CircularTimer, ConfettiBurst, ParticleField } from './FxLayer';

const QUESTION_TIME_LIMIT = 30;
const LETTERS = ['A', 'B', 'C', 'D'];

type QuizStage = 'start' | 'playing' | 'result';

export function QuizPage({
  state,
  soundEnabled,
  onFinishQuiz,
  onBackToDashboard,
}: {
  state: UserProgressState;
  soundEnabled: boolean;
  onFinishQuiz: (attempt: QuizAttempt) => void;
  onBackToDashboard: () => void;
}) {
  const [stage, setStage] = useState<QuizStage>('start');
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory>('Semua Kategori');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIME_LIMIT);
  const [elapsedTotalSeconds, setElapsedTotalSeconds] = useState(0);
  const [finishedAttempt, setFinishedAttempt] = useState<QuizAttempt | null>(null);

  const evaluatedQuestionRef = useRef<number>(-1);

  const activeQuestions = useMemo(() => {
    if (selectedCategory === 'Semua Kategori') {
      return QUIZ_QUESTIONS;
    }
    const filtered = QUIZ_QUESTIONS.filter((q) => q.category === selectedCategory);
    return filtered.length > 0 ? filtered : QUIZ_QUESTIONS;
  }, [selectedCategory]);

  const currentQuestion = activeQuestions[questionIndex] ?? activeQuestions[0];
  const levelInfo = getLevelFromXp(state.totalPoints);
  const isRevealed = submitted || timedOut;

  useEffect(() => {
    if (stage !== 'playing' || isRevealed) return;
    const timer = window.setInterval(() => {
      setElapsedTotalSeconds((prev) => prev + 1);
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, isRevealed]);

  useEffect(() => {
    if (stage !== 'playing' || secondsLeft > 0 || isRevealed) return;
    if (evaluatedQuestionRef.current !== questionIndex) {
      evaluatedQuestionRef.current = questionIndex;
      setTimedOut(true);
      playQuizWrongFx(soundEnabled);
    }
  }, [stage, secondsLeft, isRevealed, questionIndex, soundEnabled]);

  const resetQuizSession = (targetStage: QuizStage) => {
    evaluatedQuestionRef.current = -1;
    setQuestionIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setTimedOut(false);
    setCorrectCount(0);
    setSecondsLeft(QUESTION_TIME_LIMIT);
    setElapsedTotalSeconds(0);
    setFinishedAttempt(null);
    setStage(targetStage);
  };

  const handleStartQuiz = () => {
    unlockAudioContext();
    playClickFx(soundEnabled);
    resetQuizSession('playing');
  };

  const handlePickOption = (optIndex: number) => {
    if (isRevealed) return;
    unlockAudioContext();
    playClickFx(soundEnabled);
    setSelectedOption(optIndex);
  };

  const handleSubmitAnswer = () => {
    if (isRevealed || selectedOption === null) return;
    if (evaluatedQuestionRef.current === questionIndex) return;
    unlockAudioContext();
    evaluatedQuestionRef.current = questionIndex;
    setSubmitted(true);

    if (selectedOption === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
      playQuizCorrectFx(soundEnabled);
    } else {
      playQuizWrongFx(soundEnabled);
    }
  };

  const handleNextQuestion = () => {
    playClickFx(soundEnabled);
    if (questionIndex + 1 < activeQuestions.length) {
      evaluatedQuestionRef.current = -1;
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setSubmitted(false);
      setTimedOut(false);
      setSecondsLeft(QUESTION_TIME_LIMIT);
      return;
    }

    const summary = computeQuizResult(
      correctCount,
      activeQuestions.length,
      Math.max(1, elapsedTotalSeconds)
    );
    const attempt: QuizAttempt = {
      id: `quiz-${Date.now()}`,
      dateIso: new Date().toISOString(),
      category: selectedCategory,
      ...summary,
    };
    setFinishedAttempt(attempt);
    setStage('result');
    onFinishQuiz(attempt);

    playQuizCompleteFx(soundEnabled);
    window.setTimeout(() => {
      if (attempt.percentage >= 70) {
        playAchievementFx(soundEnabled);
      } else {
        playQuizLowEvalFx(soundEnabled);
      }
    }, 240);
  };

  const bestScorePct =
    state.quizHistory.length > 0
      ? Math.max(...state.quizHistory.map((h) => h.percentage))
      : 0;

  if (stage === 'start') {
    return (
      <div className="p-3 min-[375px]:p-4 space-y-3 min-[375px]:space-y-4">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#071A36] via-[#102B55] to-[#1677FF] text-white p-4 min-[375px]:p-5 shadow-lg space-y-2.5 min-[375px]:space-y-3">
          <ParticleField />
          <div className="relative z-10 space-y-2 min-[375px]:space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#38D6FF]">
              <ClipboardList className="w-3.5 h-3.5" />
              Evaluasi Interaktif Multimedia
            </span>
            <h2 className="text-xl font-extrabold tracking-tight">KUIS MULTIMEDIA</h2>
            <p className="text-xs text-[#A7DEFF] leading-relaxed">
              Uji pemahamanmu seputar multimedia, desain grafis, audio-video, dan animasi. Kumpulkan XP & Koin untuk membuka pesawat baru!
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-xl bg-[#071A36]/75 border border-[#38D6FF]/25 p-2.5 text-center">
                <p className="text-[10px] text-[#A7DEFF] font-bold">Jumlah Soal</p>
                <p className="text-sm font-extrabold text-white tabular-nums">
                  {activeQuestions.length} Soal
                </p>
              </div>
              <div className="rounded-xl bg-[#071A36]/75 border border-[#38D6FF]/25 p-2.5 text-center">
                <p className="text-[10px] text-[#A7DEFF] font-bold">Skor Terbaik</p>
                <p className="text-sm font-extrabold text-[#38D6FF] tabular-nums">
                  {bestScorePct}%
                </p>
              </div>
              <div className="rounded-xl bg-[#071A36]/75 border border-[#38D6FF]/25 p-2.5 text-center">
                <p className="text-[10px] text-[#A7DEFF] font-bold">Riwayat</p>
                <p className="text-sm font-extrabold text-amber-300 tabular-nums">
                  {state.quizHistory.length}x
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 min-[375px]:p-4 shadow-sm space-y-2.5 min-[375px]:space-y-3">
          <div>
            <h3 className="text-sm font-extrabold text-[#102B55]">Pilih Kategori Kuis</h3>
            <p className="text-xs text-[#102B55]/70 mt-0.5">
              Pilih semua kategori (12 soal lengkap) atau fokus pada topik tertentu.
            </p>
          </div>

          <div className="space-y-2">
            {QUIZ_CATEGORIES.map((cat) => {
              const count =
                cat === 'Semua Kategori'
                  ? QUIZ_QUESTIONS.length
                  : QUIZ_QUESTIONS.filter((q) => q.category === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playClickFx(soundEnabled);
                    setSelectedCategory(cat);
                  }}
                  className={`w-full min-h-[46px] px-3.5 rounded-xl border-2 flex items-center justify-between text-xs font-extrabold transition ${
                    active
                      ? 'bg-[#071A36] border-[#38D6FF] text-white shadow-sm'
                      : 'bg-[#F4F9FF] border-[#1677FF]/15 text-[#102B55] hover:border-[#1677FF]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={active ? 'text-[#38D6FF]' : 'text-[#1677FF]'}>
                    {count} Soal
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleStartQuiz}
            className="animate-neon-pulse w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#1677FF] to-[#38D6FF] text-white font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>MULAI KUIS</span>
          </button>
        </section>
      </div>
    );
  }

  if (stage === 'result' && finishedAttempt) {
    const passed = finishedAttempt.percentage >= 70;
    return (
      <div className="relative p-3 min-[375px]:p-4 space-y-3 min-[375px]:space-y-4 overflow-hidden">
        <ConfettiBurst active={passed} />
        <section className="rounded-3xl bg-gradient-to-br from-[#071A36] via-[#102B55] to-[#1677FF] text-white p-4 min-[375px]:p-5 text-center space-y-2.5 min-[375px]:space-y-3 shadow-lg">
          <Award className="w-12 h-12 mx-auto text-[#38D6FF]" />
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[10px] font-extrabold uppercase tracking-wider text-[#38D6FF]">
            {passed ? 'Evaluasi Lulus · Hebat!' : 'Evaluasi Selesai · Terus Berlatih'}
          </span>
          <h2 className="text-3xl font-extrabold tabular-nums">
            <AnimatedCounter value={finishedAttempt.percentage} />%
          </h2>
          <p className="text-xs text-[#A7DEFF]">
            Kategori: <strong>{finishedAttempt.category ?? 'Semua Kategori'}</strong>
          </p>

          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="rounded-xl bg-[#071A36]/80 p-2.5 border border-white/10">
              <p className="text-[10px] text-[#A7DEFF]">Benar</p>
              <p className="text-sm font-extrabold text-emerald-300 tabular-nums">
                {finishedAttempt.correctCount}
              </p>
            </div>
            <div className="rounded-xl bg-[#071A36]/80 p-2.5 border border-white/10">
              <p className="text-[10px] text-[#A7DEFF]">Salah</p>
              <p className="text-sm font-extrabold text-rose-300 tabular-nums">
                {finishedAttempt.wrongCount}
              </p>
            </div>
            <div className="rounded-xl bg-[#071A36]/80 p-2.5 border border-white/10">
              <p className="text-[10px] text-[#A7DEFF]">Nilai Akhir</p>
              <p className="text-sm font-extrabold text-[#38D6FF] tabular-nums">
                {finishedAttempt.score}
              </p>
            </div>
          </div>
        </section>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              unlockAudioContext();
              playClickFx(soundEnabled);
              resetQuizSession('playing');
            }}
            className="w-full min-h-[46px] rounded-2xl bg-[#1677FF] text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow active:scale-[0.98] transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>ULANGI KUIS</span>
          </button>
          <button
            type="button"
            onClick={() => resetQuizSession('start')}
            className="w-full min-h-[44px] rounded-2xl bg-white border border-[#1677FF]/20 text-xs font-extrabold text-[#102B55]"
          >
            Pilih Kategori Lain
          </button>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="w-full min-h-[42px] rounded-xl bg-[#EAF4FF] text-xs font-extrabold text-[#1677FF]"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((questionIndex + 1) / activeQuestions.length) * 100);

  return (
    <div className="p-3 min-[375px]:p-4 space-y-2.5 min-[375px]:space-y-3.5">
      {/* Quiz HUD */}
      <section className="rounded-2xl bg-gradient-to-r from-[#071A36] to-[#1677FF] text-white p-3 min-[375px]:p-3.5 space-y-2 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 text-[10.5px] min-[375px]:text-[11px] font-bold text-[#38D6FF]">
              <Zap className="w-3.5 h-3.5 shrink-0" /> Level {levelInfo.level} · {state.totalPoints} XP
            </span>
            <p className="text-xs font-extrabold mt-0.5 tabular-nums">
              Soal {questionIndex + 1} dari {activeQuestions.length} · Skor: {correctCount * 10}
            </p>
          </div>
          <CircularTimer secondsLeft={secondsLeft} totalSeconds={QUESTION_TIME_LIMIT} size={44} />
        </div>
        <div className="h-1.5 rounded-full bg-[#040E21] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#38D6FF] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Question Card */}
      <section className="space-y-2.5 min-[375px]:space-y-3">
        <div className="rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 min-[375px]:p-4 shadow-sm space-y-1.5 min-[375px]:space-y-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1677FF]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            {currentQuestion.topicTag}
          </span>
          <h2 className="text-[13px] min-[375px]:text-sm font-extrabold text-[#102B55] leading-snug">
            {currentQuestion.question}
          </h2>
        </div>

        <div className="space-y-2">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isRight = idx === currentQuestion.correctIndex;
            let styleClass =
              'bg-white border-[#1677FF]/15 text-[#102B55] hover:border-[#1677FF]';

            if (isRevealed) {
              if (isRight) {
                styleClass =
                  'bg-emerald-50 border-emerald-500 text-emerald-950 animate-match-success shadow-sm';
              } else if (isSelected && !isRight) {
                styleClass = 'bg-rose-50 border-rose-500 text-rose-950';
              } else {
                styleClass = 'bg-white/70 border-slate-200 text-slate-500';
              }
            } else if (isSelected) {
              styleClass =
                'bg-[#071A36] border-[#38D6FF] text-white shadow-[0_6px_16px_rgba(22,119,255,0.2)]';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isRevealed}
                onClick={() => handlePickOption(idx)}
                className={`w-full min-h-[46px] min-[375px]:min-h-[52px] rounded-2xl border-2 px-3 min-[375px]:px-3.5 py-2.5 min-[375px]:py-3 flex items-center gap-2.5 min-[375px]:gap-3 text-left transition active:scale-[0.98] ${styleClass}`}
              >
                <span
                  className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                    isRevealed && isRight
                      ? 'bg-emerald-500 text-white'
                      : isRevealed && isSelected && !isRight
                      ? 'bg-rose-500 text-white'
                      : isSelected
                      ? 'bg-[#38D6FF] text-[#071A36]'
                      : 'bg-[#EAF4FF] text-[#1677FF]'
                  }`}
                >
                  {LETTERS[idx]}
                </span>
                <span className="text-xs font-bold flex-1 leading-snug">{opt}</span>
                {isRevealed && isRight && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {isRevealed && isSelected && !isRight && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {!isRevealed ? (
          <button
            type="button"
            disabled={selectedOption === null}
            onClick={handleSubmitAnswer}
            className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#1677FF] to-[#38D6FF] disabled:opacity-45 text-white font-extrabold text-sm tracking-wide shadow-md active:scale-[0.98] transition"
          >
            JAWAB
          </button>
        ) : (
          <div className="rounded-2xl bg-[#071A36] text-white p-3.5 min-[375px]:p-4 space-y-2 min-[375px]:space-y-2.5 border border-[#38D6FF]/35">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span
                className={
                  timedOut
                    ? 'text-amber-300'
                    : selectedOption === currentQuestion.correctIndex
                    ? 'text-emerald-300'
                    : 'text-rose-300'
                }
              >
                {timedOut
                  ? 'Waktu Habis!'
                  : selectedOption === currentQuestion.correctIndex
                  ? 'Jawaban Benar!'
                  : 'Jawaban Kurang Tepat'}
              </span>
              <span className="text-[#38D6FF]">Pembahasan</span>
            </div>
            <p className="text-xs text-[#A7DEFF] leading-relaxed">
              {currentQuestion.explanation}
            </p>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-[#38D6FF] to-[#1677FF] text-[#071A36] font-extrabold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <span>
                {questionIndex + 1 < activeQuestions.length
                  ? 'Pertanyaan Berikutnya'
                  : 'Lihat Nilai Akhir'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
