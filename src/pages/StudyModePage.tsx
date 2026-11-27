import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  RotateCw,
  Shuffle,
  X,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { Flashcard, StudySet } from '../types';

export default function StudyModePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [set, setSet] = useState<StudySet | null>(null);
  const [deck, setDeck] = useState<Flashcard[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [knownIds, setKnownIds] = useState<Record<number, boolean>>({});
  const [learningIds, setLearningIds] = useState<Record<number, boolean>>({});
  const [completed, setCompleted] = useState(false);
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
        setDeck(data.cards);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load study set');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const persistProgress = useCallback(
    async (knownCount: number, learningCount: number, total: number) => {
      if (!user || !set || total === 0) return;
      const pct = Math.round((knownCount / total) * 100);
      try {
        await api.progress.save({
          studySetId: set._id,
          knownCards: knownCount,
          stillLearningCards: learningCount,
          totalCards: total,
          score: pct,
          mode: 'study',
        });
      } catch {
        // Silent fallback if unauthenticated or offline
      }
    },
    [user, set]
  );

  const handleMark = (status: 'known' | 'learning') => {
    const nextKnown = { ...knownIds };
    const nextLearning = { ...learningIds };
    if (status === 'known') {
      nextKnown[currentIdx] = true;
      delete nextLearning[currentIdx];
    } else {
      nextLearning[currentIdx] = true;
      delete nextKnown[currentIdx];
    }
    setKnownIds(nextKnown);
    setLearningIds(nextLearning);
    setFlipped(false);

    if (currentIdx + 1 < deck.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      const knownCount = Object.keys(nextKnown).length;
      const learningCount = Object.keys(nextLearning).length;
      setCompleted(true);
      persistProgress(knownCount, learningCount, deck.length);
    }
  };

  const handleShuffle = () => {
    if (!set) return;
    const copy = [...set.cards];
    if (!shuffled) {
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
    }
    setDeck(copy);
    setShuffled(!shuffled);
    setCurrentIdx(0);
    setFlipped(false);
    setKnownIds({});
    setLearningIds({});
    setCompleted(false);
    showToast(!shuffled ? 'Cards shuffled' : 'Original card order restored');
  };

  const resetSession = (onlyLearning = false) => {
    if (!set) return;
    if (onlyLearning) {
      const subset = deck.filter((_, idx) => learningIds[idx]);
      if (subset.length > 0) {
        setDeck(subset);
      }
    } else {
      setDeck(set.cards);
      setShuffled(false);
    }
    setCurrentIdx(0);
    setFlipped(false);
    setKnownIds({});
    setLearningIds({});
    setCompleted(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (completed || deck.length === 0) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        setFlipped(false);
        setCurrentIdx((i) => Math.min(deck.length - 1, i + 1));
      } else if (e.code === 'ArrowLeft') {
        setFlipped(false);
        setCurrentIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [completed, deck.length]);

  const knownCount = Object.keys(knownIds).length;
  const learningCount = Object.keys(learningIds).length;
  const reviewedCount = knownCount + learningCount;
  const progressPercent = deck.length > 0 ? Math.round((reviewedCount / deck.length) * 100) : 0;

  return (
    <AppShell>
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
          <span>Loading Study Mode...</span>
        </div>
      ) : error || !set ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-red-600 text-sm font-medium">{error || 'Set not found'}</p>
          <Link to="/explore" className="mt-4 inline-block text-sm font-semibold text-[#4255FF]">
            Back to Explore
          </Link>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                to={`/sets/${set._id}`}
                className="p-2 rounded-xl bg-white border border-slate-200 text-[#282E3E] hover:bg-slate-50"
                aria-label="Back to set details"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <p className="text-xs font-semibold text-[#4255FF]">Study Mode</p>
                <h1 className="text-lg sm:text-xl font-display font-bold text-[#282E3E]">
                  {set.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShuffle}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  shuffled
                    ? 'bg-[#4255FF] text-white border-[#4255FF]'
                    : 'bg-white text-[#282E3E] border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>{shuffled ? 'Shuffled' : 'Shuffle'}</span>
              </button>
              <button
                type="button"
                onClick={() => resetSession(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-[#282E3E] border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Progress Tracker */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 tabular-nums">
              <span>
                Card {Math.min(currentIdx + 1, deck.length)} of {deck.length}
              </span>
              <div className="flex items-center gap-4">
                <span className="text-[#23B26D] font-semibold">Known: {knownCount}</span>
                <span className="text-amber-600 font-semibold">Still Learning: {learningCount}</span>
              </div>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#4255FF] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {completed ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-6">
              <div>
                <p className="text-sm font-semibold text-[#23B26D]">Session Complete</p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-[#282E3E]">
                  You reviewed all {deck.length} flashcards
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                <div className="p-4 rounded-xl bg-[#23B26D]/10 border border-[#23B26D]/20">
                  <p className="text-2xl font-display font-bold text-[#23B26D] tabular-nums">
                    {knownCount}
                  </p>
                  <p className="text-xs font-medium text-slate-700 mt-1">Known</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <p className="text-2xl font-display font-bold text-amber-700 tabular-nums">
                    {learningCount}
                  </p>
                  <p className="text-xs font-medium text-slate-700 mt-1">Still Learning</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {learningCount > 0 && (
                  <button
                    type="button"
                    onClick={() => resetSession(true)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors"
                  >
                    Study {learningCount} Still Learning Cards
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => resetSession(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-[#282E3E] bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Study All Cards Again
                </button>
                <Link
                  to={`/sets/${set._id}/quiz`}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#23B26D] hover:bg-[#1E9B5E] rounded-xl transition-colors"
                >
                  Take Quiz
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* 3D Flip Card */}
              <div
                className="perspective-1200 cursor-pointer select-none"
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setFlipped((f) => !f);
                }}
                aria-label="Flashcard, click or press Space to flip"
              >
                <div
                  className={`relative w-full min-h-[320px] sm:min-h-[360px] transition-transform duration-500 transform-style-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front: Term */}
                  <div className="absolute inset-0 backface-hidden bg-white rounded-2xl border border-slate-200 shadow-sm p-8 sm:p-12 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-semibold text-[#4255FF] mb-4">
                      Term / Question
                    </span>
                    <p className="text-2xl sm:text-3xl font-display font-bold text-[#282E3E] max-w-xl leading-snug">
                      {deck[currentIdx]?.term}
                    </p>
                    <span className="mt-8 inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Click card or press Space to flip</span>
                    </span>
                  </div>

                  {/* Back: Definition */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-[#4255FF] to-[#5865F2] text-white rounded-2xl shadow-sm p-8 sm:p-12 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-semibold text-white/75 mb-4">
                      Definition / Answer
                    </span>
                    <p className="text-lg sm:text-2xl font-medium max-w-xl leading-relaxed">
                      {deck[currentIdx]?.definition}
                    </p>
                    <span className="mt-8 inline-flex items-center gap-1.5 text-xs text-white/70">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Click to flip back</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCurrentIdx((i) => Math.max(0, i - 1));
                    }}
                    disabled={currentIdx === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-[#282E3E] hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCurrentIdx((i) => Math.min(deck.length - 1, i + 1));
                    }}
                    disabled={currentIdx === deck.length - 1}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-[#282E3E] hover:bg-slate-50 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleMark('learning')}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span>Still Learning</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMark('known')}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#23B26D] hover:bg-[#1E9B5E] transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span>Known</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
}
