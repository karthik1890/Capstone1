import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, Loader2, PlusCircle, Search } from 'lucide-react';
import AppShell from '../components/AppShell';
import ConfirmModal from '../components/ConfirmModal';
import StudySetCard from '../components/StudySetCard';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { SUBJECTS, type StudySet } from '../types';

export default function MySetsPage() {
  const { showToast } = useToast();
  const [sets, setSets] = useState<StudySet[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState<StudySet | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadMySets = async () => {
    setLoading(true);
    try {
      const data = await api.sets.list({ mine: true });
      setSets(data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load your sets', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMySets();
  }, []);

  const filteredSets = useMemo(() => {
    return sets.filter((set) => {
      const matchesSubject = subjectFilter === 'All' || set.subject === subjectFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        set.title.toLowerCase().includes(q) ||
        set.description.toLowerCase().includes(q) ||
        set.cards.some((c) => c.term.toLowerCase().includes(q));
      return matchesSubject && matchesSearch;
    });
  }, [sets, search, subjectFilter]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.sets.remove(deleteTarget._id);
      setSets((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      showToast(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete set', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#282E3E]">
              My Study Sets
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage, edit, and practice the flashcard sets you have created.
            </p>
          </div>

          <Link
            to="/create"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors shadow-sm whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Study Set</span>
          </Link>
        </div>

        {/* Search & Subject Filter */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your sets or flashcards..."
              aria-label="Search my study sets"
              className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter by subject"
            className="px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] text-[#282E3E] focus:bg-white focus:border-[#4255FF] focus:outline-none"
          >
            <option value="All">All Subjects</option>
            {SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
            <span>Loading your study sets...</span>
          </div>
        ) : filteredSets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h2 className="text-lg font-display font-bold text-[#282E3E]">
              {sets.length === 0 ? 'You have not created any study sets yet' : 'No matching sets'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
              {sets.length === 0
                ? 'Build your first flashcard deck in seconds and start studying with 3D cards and quizzes.'
                : 'Try adjusting your search query or subject filter.'}
            </p>
            <Link
              to="/create"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Your First Set</span>
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSets.map((set) => (
              <StudySetCard
                key={set._id}
                set={set}
                isOwner={true}
                onDelete={(target) => setDeleteTarget(target)}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Study Set"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? All ${deleteTarget?.cards.length || 0} flashcards in this set will be permanently removed.`}
        confirmLabel="Delete Set"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  );
}
