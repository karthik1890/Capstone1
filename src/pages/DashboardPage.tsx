import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  FolderOpen,
  Layers,
  Loader2,
  PlusCircle,
  TrendingUp,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import StudySetCard from '../components/StudySetCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ProgressEntry, StudySet, UserStats } from '../types';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserStats>({
    totalStudySets: 0,
    totalFlashcards: 0,
    setsStudied: 0,
    averageScore: 0,
  });
  const [recentProgress, setRecentProgress] = useState<ProgressEntry[]>([]);
  const [recommendedSets, setRecommendedSets] = useState<StudySet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [progressData, publicSets] = await Promise.all([
          api.progress.list(),
          api.sets.list({ sort: 'trending' }),
        ]);
        if (!active) return;
        setStats(progressData.stats);
        setRecentProgress(progressData.entries.slice(0, 4));
        setRecommendedSets(publicSets.slice(0, 6));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Welcome & Quick Actions */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-[#4255FF]">Personal Learning Workspace</p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-[#282E3E]">
              Welcome back, {user?.username}
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-xl">
              Review your recently studied decks, create a new flashcard set, or jump straight into a
              practice quiz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors shadow-sm whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Study Set</span>
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#282E3E] bg-[#F6F7FB] hover:bg-slate-200/70 border border-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-[#4255FF]" />
              <span>Explore Sets</span>
            </Link>
          </div>
        </section>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
            <span>Loading your study statistics...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-sm">
            {error}
          </div>
        ) : (
          <>
            {/* 4-Column KPI Row */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>My Study Sets</span>
                  <FolderOpen className="w-4 h-4 text-[#4255FF]" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#282E3E] tabular-nums">
                  {stats.totalStudySets}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Total Flashcards</span>
                  <Layers className="w-4 h-4 text-[#5865F2]" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#282E3E] tabular-nums">
                  {stats.totalFlashcards}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Sets Studied</span>
                  <Compass className="w-4 h-4 text-[#23B26D]" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#282E3E] tabular-nums">
                  {stats.setsStudied}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 p-5">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Average Score</span>
                  <TrendingUp className="w-4 h-4 text-[#23B26D]" />
                </div>
                <p className="mt-2 text-3xl font-display font-bold text-[#23B26D] tabular-nums">
                  {stats.averageScore}%
                </p>
              </div>
            </section>

            {/* Continue Learning / Recently Studied */}
            <section>
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-xl font-display font-bold text-[#282E3E]">Continue Learning</h2>
                <Link to="/my-sets" className="text-sm font-semibold text-[#4255FF] hover:underline">
                  View My Sets
                </Link>
              </div>

              {recentProgress.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center">
                  <p className="text-base font-display font-semibold text-[#282E3E]">
                    No study sessions recorded yet
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Open any flashcard set below to start studying and track your mastery.
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {recentProgress.map((entry) => {
                    const setObj = typeof entry.studySetId === 'object' ? entry.studySetId : null;
                    if (!setObj) return null;
                    const pct = entry.totalCards
                      ? Math.min(100, Math.round((entry.knownCards / entry.totalCards) * 100))
                      : entry.score;
                    return (
                      <div
                        key={entry._id}
                        className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-[#4255FF]">{setObj.subject}</span>
                            <span className="capitalize">Last mode: {entry.mode}</span>
                          </div>
                          <Link
                            to={`/sets/${setObj._id}`}
                            className="mt-1.5 block text-lg font-display font-bold text-[#282E3E] hover:text-[#4255FF]"
                          >
                            {setObj.title}
                          </Link>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 tabular-nums">
                            <span>
                              {entry.knownCards} of {entry.totalCards} cards known
                            </span>
                            <span className="font-semibold text-[#23B26D]">{entry.score}% score</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#23B26D] rounded-full transition-all"
                              style={{ width: `${Math.max(6, pct)}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                          <Link
                            to={`/sets/${setObj._id}/study`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-lg transition-colors"
                          >
                            <span>Resume Study</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            to={`/sets/${setObj._id}/quiz`}
                            className="px-3 py-1.5 text-xs font-semibold text-[#282E3E] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            Take Quiz
                          </Link>
                          <Link
                            to={`/sets/${setObj._id}/learn`}
                            className="px-3 py-1.5 text-xs font-semibold text-[#282E3E] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            Learn
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Recommended Study Sets */}
            <section>
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-xl font-display font-bold text-[#282E3E]">
                  Recommended Study Sets
                </h2>
                <Link to="/explore" className="text-sm font-semibold text-[#4255FF] hover:underline">
                  Explore all sets
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {recommendedSets.map((set) => (
                  <StudySetCard
                    key={set._id}
                    set={set}
                    isOwner={user?._id === set.userId}
                  />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
