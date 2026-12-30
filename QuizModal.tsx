import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { QUIZ_QUESTION_BANK } from '../data/seed';
import { SheetModal } from './SheetModal';
import { Badge } from './Badge';

export const QuizModal: React.FC = () => {
  const { activeQuizTest, setActiveQuizTest, recordQuizScore, pushToast } = usePortal();

  const questions = useMemo(() => {
    if (!activeQuizTest) return [];
    const matched = QUIZ_QUESTION_BANK.filter((q) => q.category === activeQuizTest.category);
    const others = QUIZ_QUESTION_BANK.filter((q) => q.category !== activeQuizTest.category);
    return [...matched, ...others].slice(0, 5);
  }, [activeQuizTest]);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (activeQuizTest) {
      setIndex(0);
      setAnswers({});
      setSubmitted(false);
      setSecondsLeft(Math.max(5, activeQuizTest.duration_mins) * 60 - 18); // match live timer aesthetic
    }
  }, [activeQuizTest]);

  useEffect(() => {
    if (!activeQuizTest || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeQuizTest, submitted]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleSubmit = () => {
    if (!activeQuizTest) return;
    let correct = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const accuracy = Math.round((correct / Math.max(1, questions.length)) * 100);
    recordQuizScore({
      testId: activeQuizTest.id,
      testTitle: activeQuizTest.title,
      category: activeQuizTest.category,
      score: correct,
      total: questions.length,
      accuracy,
      date: new Date().toISOString().slice(0, 10),
    });
    setSubmitted(true);
    pushToast({
      title: `Mock Completed: ${correct}/${questions.length} (${accuracy}%)`,
      description: 'Scorecard saved to your AI Career Studio.',
      tone: accuracy >= 60 ? 'success' : 'warning',
    });
  };

  const current = questions[index];
  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  // Topic-wise breakdown
  const topicBreakdown = useMemo(() => {
    const map: Record<string, { right: number; total: number }> = {};
    questions.forEach((q) => {
      if (!map[q.category]) map[q.category] = { right: 0, total: 0 };
      map[q.category].total += 1;
      if (answers[q.id] === q.correctIndex) map[q.category].right += 1;
    });
    return Object.entries(map);
  }, [questions, answers]);

  return (
    <SheetModal
      open={Boolean(activeQuizTest)}
      onClose={() => setActiveQuizTest(null)}
      title={activeQuizTest?.title ?? 'Mock Assessment'}
      subtitle={
        activeQuizTest
          ? `${activeQuizTest.category} · ${activeQuizTest.total_marks} Marks · Interactive Mock Lab`
          : undefined
      }
      maxWidth="max-w-2xl"
    >
      {!submitted && current ? (
        <div className="space-y-5">
          {/* Timer & Progress Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge tone="cyan">
                Q {index + 1} / {questions.length}
              </Badge>
              <Badge tone="violet">{current.category}</Badge>
            </div>
            <div className="liquid-pill px-3.5 py-1.5 rounded-full flex items-center gap-2 font-mono text-sm font-semibold text-theme-primary">
              <Clock className="h-4 w-4" />
              {mm}:{ss}
            </div>
          </div>

          <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-zinc-700 dark:bg-zinc-200 transition-all duration-300"
              style={{ width: `${((index + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question Box */}
          <div className="liquid-subcard rounded-2xl p-4 sm:p-5">
            <p className="text-sm sm:text-base font-semibold text-theme-primary leading-relaxed">
              {current.prompt}
            </p>
            <div className="mt-4 grid gap-2.5">
              {current.options.map((opt, oi) => {
                const selected = answers[current.id] === oi;
                const letter = String.fromCharCode(65 + oi);
                return (
                  <button
                    key={opt}
                    onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: oi }))}
                    className={`w-full rounded-2xl px-4 py-3 text-left text-sm flex items-center gap-3 border transition-all active:scale-[0.99] ${
                      selected
                        ? 'bg-zinc-700 text-white border-zinc-700 dark:bg-zinc-200 dark:text-zinc-800 dark:border-white shadow-sm'
                        : 'liquid-pill text-theme-secondary hover:border-black/30 dark:hover:border-white/30'
                    }`}
                  >
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                        selected
                          ? 'bg-white text-zinc-900 dark:bg-zinc-950 dark:text-white'
                          : 'bg-black/[0.06] dark:bg-white/10 text-theme-muted'
                      }`}
                    >
                      {letter}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stepper Dots */}
          <div className="flex items-center justify-center gap-2">
            {questions.map((q, qi) => (
              <button
                key={q.id}
                onClick={() => setIndex(qi)}
                aria-label={`Question ${qi + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  qi === index
                    ? 'w-7 bg-zinc-700 dark:bg-zinc-200'
                    : answers[q.id] !== undefined
                    ? 'w-2.5 bg-zinc-500 dark:bg-zinc-400'
                    : 'w-2.5 bg-zinc-300 dark:bg-zinc-700'
                }`}
              />
            ))}
          </div>

          {/* Nav Buttons */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="liquid-pill px-4 py-2.5 rounded-full text-sm font-semibold text-theme-secondary disabled:opacity-40 flex items-center gap-1.5"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            {index < questions.length - 1 ? (
              <button
                onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="liquid-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-1.5"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="liquid-btn-primary px-6 py-2.5 rounded-full text-sm font-semibold"
              >
                Submit & View Scorecard
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Scorecard Summary */
        <div className="space-y-5">
          <div className="liquid-subcard rounded-3xl p-6 text-center">
            <Award className="h-10 w-10 text-theme-primary mx-auto mb-2" />
            <p className="font-display text-3xl font-bold text-theme-primary">
              {score} / {questions.length}
            </p>
            <p className="text-sm text-theme-muted mt-1">
              Accuracy: {Math.round((score / Math.max(1, questions.length)) * 100)}% · Automated
              Scorecard
            </p>
          </div>

          {/* Topic Breakdown Bars */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
              Topic-Wise Performance Analytics
            </p>
            {topicBreakdown.map(([cat, stat]) => {
              const pct = Math.round((stat.right / stat.total) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-theme-primary">{cat}</span>
                    <span className="font-mono text-theme-muted">
                      {stat.right}/{stat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-zinc-700 dark:bg-zinc-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Answer Review */}
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {questions.map((q, qi) => {
              const ok = answers[q.id] === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="liquid-subcard rounded-2xl p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-start gap-2">
                    {ok ? (
                      <CheckCircle2 className="h-4 w-4 text-theme-primary shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-4 w-4 text-theme-muted shrink-0 mt-0.5" />
                    )}
                    <p className="font-semibold text-theme-primary">
                      Q{qi + 1}. {q.prompt}
                    </p>
                  </div>
                  <p className="text-theme-primary font-medium pl-6">
                    Answer: {q.options[q.correctIndex]}
                  </p>
                  <p className="text-theme-muted pl-6">{q.explanation}</p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => {
                setAnswers({});
                setIndex(0);
                setSubmitted(false);
              }}
              className="liquid-pill px-4 py-2.5 rounded-full text-sm font-semibold text-theme-primary flex items-center gap-1.5"
            >
              <RotateCcw className="h-4 w-4" /> Retake Mock
            </button>
            <button
              onClick={() => setActiveQuizTest(null)}
              className="liquid-btn-primary px-5 py-2.5 rounded-full text-sm font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </SheetModal>
  );
};
