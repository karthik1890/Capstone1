import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { Flashcard, StudySet } from '../types';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isAnswerMatch(userInput: string, targetTerm: string, targetDefinition: string): boolean {
  const cleanInput = normalizeText(userInput);
  if (!cleanInput) return false;
  const cleanTerm = normalizeText(targetTerm);
  const cleanDef = normalizeText(targetDefinition);

  // Prompt shows definition -> user types term (or vice versa), accept exact or high keyword overlap
  if (cleanInput === cleanTerm || cleanInput === cleanDef) return true;
  if (cleanTerm.includes(cleanInput) && cleanInput.length >= Math.min(4, cleanTerm.length)) {
    return true;
  }
  return false;
}

export default function LearnModePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [set, setSet] = useState<StudySet | null>(null);
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [masteredCount, setMasteredCount] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [checked, setChecked] = useState<{ correct: boolean; expected: string } | null>(null);
  const [missedCount, setMissedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await api.sets.getById(id!);
        if (!active) return;
        setSet(data);
        setQueue(data.cards);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load Learn Mode');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const saveMastery = useCallback(
    async (total: number, misses: number) => {
      if (!user || !set || total === 0) return;
      const accuracy = Math.max(40, Math.round(((total - Math.min(total, misses)) / total) * 100));
      try {
        await api.progress.save({
          studySetId: set._id,
          knownCards: total,
          stillLearningCards: 0,
          totalCards: total,
          score: accuracy,
          mode: 'learn',
        });
      } catch {
        // Ignore silent save error
      }
    },
    [user, set]
  );

  const currentCard = queue[0];
  const totalCards = set?.cards.length || 0;
  const completed = Boolean(set && queue.length === 0);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCard || checked) return;
    const isCorrect = isAnswerMatch(userAnswer, currentCard.term, currentCard.definition);
    setChecked({ correct: isCorrect, expected: currentCard.term });
    if (!isCorrect) {
      setMissedCount((m) => m + 1);
    }
  };

  const advanceQueue = (overrideCorrect = false) => {
    if (!currentCard || !checked) return;
    const wasCorrect = checked.correct || overrideCorrect;

    let nextQueue: Flashcard[];
    let nextMastered = masteredCount;
    if (wasCorrect) {
      nextQueue = queue.slice(1);
      nextMastered = masteredCount + 1;
    } else {
      // Re-insert incorrectly answered card at the end to repeat until mastered
      nextQueue = [...queue.slice(1), currentCard];
    }

    setQueue(nextQueue);
    setMasteredCount(nextMastered);
    setUserAnswer('');
    setChecked(null);

    if (nextQueue.length === 0 && set) {
      saveMastery(set.cards.length, missedCount);
    }
  };

  const restartLearn = () => {
    if (!set) return;
    setQueue(set.cards);
    setMasteredCount(0);
    setMissedCount(0);
    setUserAnswer('');
    setChecked(null);
  };

  const progressPct = totalCards > 0 ? Math.round((masteredCount / totalCards) * 100) : 0;

  return (
    <AppShell>
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
          <span>Preparing Learn Mode...</span>
        </div>
      ) : error || !set ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-red-600 text-sm font-medium">{error || 'Study set not found'}</p>
          <Link to="/explore" className="mt-4 inline-block text-sm font-semibold text-[#4255FF]">
            Back to Explore
          </Link>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                to={`/sets/${set._id}`}
                className="p-2 rounded-xl bg-white border border-slate-200 text-[#282E3E] hover:bg-slate-50"
                aria-label="Back to set details"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <p className="text-xs font-semibold text-[#23B26D]">Adaptive Learn Mode</p>
                <h1 className="text-lg sm:text-xl font-display font-bold text-[#282E3E]">
                  {set.title}
                </h1>
              </div>
            </div>

            <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
              Mastered: {masteredCount} / {totalCards}
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-4">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 tabular-nums">
              <span>Mastery Progress ({progressPct}%)</span>
              <span>Remaining in queue: {queue.length}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#23B26D] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {completed ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-[#23B26D]/10 text-[#23B26D] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#282E3E]">
                All {totalCards} terms mastered!
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Every card in this set has been answered correctly. Missed questions were repeated
                until you recalled them accurately.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={restartLearn}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Practice Again</span>
                </button>
                <Link
                  to={`/sets/${set._id}/quiz`}
                  className="px-5 py-2.5 text-sm font-semibold text-[#282E3E] bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Take Multiple-Choice Quiz
                </Link>
              </div>
            </div>
          ) : currentCard ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Definition prompt — type the matching term
                </p>
                <p className="mt-2 text-lg sm:text-xl font-medium text-[#282E3E] leading-relaxed">
                  {currentCard.definition}
                </p>
              </div>

              <form onSubmit={handleCheck} className="space-y-4">
                <div>
                  <label htmlFor="learn-answer" className="block text-xs font-medium text-slate-500 mb-1.5">
                    Your Answer
                  </label>
                  <input
                    id="learn-answer"
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    disabled={Boolean(checked)}
                    placeholder="Type the matching term..."
                    autoFocus
                    className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none disabled:opacity-75"
                  />
                </div>

                {!checked ? (
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setChecked({ correct: false, expected: currentCard.term });
                        setMissedCount((m) => m + 1);
                      }}
                      className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#282E3E] rounded-xl"
                    >
                      Don&apos;t know
                    </button>
                    <button
                      type="submit"
                      disabled={!userAnswer.trim()}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] disabled:opacity-40 rounded-xl transition-colors"
                    >
                      Check Answer
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 pt-2">
                    <div
                      className={`p-4 rounded-xl border flex items-start gap-3 ${
                        checked.correct
                          ? 'bg-[#23B26D]/10 border-[#23B26D]/30 text-[#282E3E]'
                          : 'bg-red-50 border-red-200 text-[#282E3E]'
                      }`}
                    >
                      {checked.correct ? (
                        <CheckCircle2 className="w-5 h-5 text-[#23B26D] shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1 text-sm">
                        <p className="font-semibold">
                          {checked.correct
                            ? 'Correct! Great recall.'
                            : 'Incorrect — this card will repeat later in this session.'}
                        </p>
                        {!checked.correct && (
                          <p className="text-slate-700">
                            Expected term: <strong className="text-[#282E3E]">{checked.expected}</strong>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3">
                      {!checked.correct && (
                        <button
                          type="button"
                          onClick={() => advanceQueue(true)}
                          className="px-4 py-2 text-xs font-semibold text-[#23B26D] bg-[#23B26D]/10 hover:bg-[#23B26D]/15 rounded-xl"
                        >
                          Override: I was right
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => advanceQueue(false)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}
