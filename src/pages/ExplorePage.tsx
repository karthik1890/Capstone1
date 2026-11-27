import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Loader2, Search } from 'lucide-react';
import AppShell from '../components/AppShell';
import StudySetCard from '../components/StudySetCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { SUBJECTS, type StudySet } from '../types';

export default function ExplorePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || '';

  const [search, setSearch] = useState(initialQuery);
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [sets, setSets] = useState<StudySet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function loadSets() {
      setLoading(true);
      setError('');
      try {
        const data = await api.sets.list({
          search: search.trim() || undefined,
          subject: selectedSubject !== 'All' ? selectedSubject : undefined,
        });
        if (!active) return;
        setSets(data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load study sets');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSets();
    return () => {
      active = false;
    };
  }, [search, selectedSubject]);

  const trendingSets = useMemo(
    () => [...sets].sort((a, b) => b.studyCount - a.studyCount).slice(0, 3),
    [sets]
  );

  const recentSets = useMemo(
    () =>
      [...sets].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [sets]
  );

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (value.trim()) {
      setSearchParams({ search: value.trim() }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header & Search */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#282E3E]">
                Explore Study Sets
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Browse curated flashcard decks across eight core subjects or search by topic.
              </p>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Filter by keyword or term..."
                aria-label="Filter study sets"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Interactive Subject Filter Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by subject">
            <button
              type="button"
              onClick={() => setSelectedSubject('All')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedSubject === 'All'
                  ? 'bg-[#4255FF] text-white shadow-sm'
                  : 'bg-[#F6F7FB] text-slate-600 hover:bg-slate-200/70 hover:text-[#282E3E]'
              }`}
            >
              All Subjects
            </button>
            {SUBJECTS.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedSubject === subj
                    ? 'bg-[#4255FF] text-white shadow-sm'
                    : 'bg-[#F6F7FB] text-slate-600 hover:bg-slate-200/70 hover:text-[#282E3E]'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
        </section>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
            <span>Loading study sets...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-sm">
            {error}
          </div>
        ) : sets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Compass className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h2 className="text-lg font-display font-bold text-[#282E3E]">No matching study sets</h2>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your search filter or choosing a different subject category.
            </p>
            <button
              type="button"
              onClick={() => {
                handleSearchChange('');
                setSelectedSubject('All');
              }}
              className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-[#4255FF] rounded-xl hover:bg-[#3445E0] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Trending Study Sets */}
            {trendingSets.length > 0 && selectedSubject === 'All' && !search.trim() && (
              <section>
                <h2 className="text-xl font-display font-bold text-[#282E3E] mb-4">
                  Trending Study Sets
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {trendingSets.map((set) => (
                    <StudySetCard
                      key={`trend_${set._id}`}
                      set={set}
                      isOwner={user?._id === set.userId}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Recently Added / All Filtered Sets */}
            <section>
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-xl font-display font-bold text-[#282E3E]">
                  {selectedSubject === 'All' && !search.trim()
                    ? 'Recently Added Study Sets'
                    : `Study Sets (${recentSets.length})`}
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {recentSets.map((set) => (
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
