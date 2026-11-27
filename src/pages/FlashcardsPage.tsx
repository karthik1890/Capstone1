import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Edit3,
  Layers,
  Loader2,
  Lock,
  Repeat,
  RotateCw,
  Search,
  Trash2,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import ConfirmModal from '../components/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { StudySet } from '../types';

export default function FlashcardsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [set, setSet] = useState<StudySet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewIdx, setPreviewIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cardSearch, setCardSearch] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await api.sets.getById(id!);
        if (!active) return;
        setSet(data);
        setPreviewIdx(0);
        setFlipped(false);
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

  const filteredCards = useMemo(() => {
    if (!set) return [];
    const q = cardSearch.trim().toLowerCase();
    if (!q) return set.cards;
    return set.cards.filter(
      (c) => c.term.toLowerCase().includes(q) || c.definition.toLowerCase().includes(q)
    );
  }, [set, cardSearch]);

  const isOwner = Boolean(user && set && user._id === set.userId);

  const handleDelete = async () => {
    if (!set) return;
    setDeleting(true);
    try {
      await api.sets.remove(set._id);
      showToast(`Deleted "${set.title}"`);
      navigate('/my-sets');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell>
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
          <span>Loading flashcards...</span>
        </div>
      ) : error || !set ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-red-600 font-medium text-sm">{error || 'Study set not found'}</p>
          <Link
            to="/explore"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4255FF] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Explore</span>
          </Link>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                <span className="text-[#4255FF] font-semibold">{set.subject}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{set.cards.length} flashcards</span>
                <span aria-hidden="true">·</span>
                <span>by {set.authorName}</span>
                {!set.isPublic && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Private
                    </span>
                  </>
                )}
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-display font-bold text-[#282E3E]">
                {set.title}
              </h1>
              {set.description && (
                <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
                  {set.description}
                </p>
              )}
            </div>

            {isOwner && (
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/edit/${set._id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#282E3E] bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Set</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>

          {/* Learning Modes Launcher */}
          <div className="grid sm:grid-cols-3 gap-4">
            <Link
              to={`/sets/${set._id}/study`}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-[#4255FF] hover:shadow-sm transition-all flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#4255FF]/10 text-[#4255FF] flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-bold text-[#282E3E]">Study Mode</p>
                <p className="text-xs text-slate-500 mt-0.5">3D flip cards & progress sort</p>
              </div>
            </Link>

            <Link
              to={`/sets/${set._id}/quiz`}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-[#5865F2] hover:shadow-sm transition-all flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#5865F2]/10 text-[#5865F2] flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-bold text-[#282E3E]">Quiz Mode</p>
                <p className="text-xs text-slate-500 mt-0.5">Multiple-choice practice test</p>
              </div>
            </Link>

            <Link
              to={`/sets/${set._id}/learn`}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-[#23B26D] hover:shadow-sm transition-all flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#23B26D]/10 text-[#23B26D] flex items-center justify-center shrink-0">
                <Repeat className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-bold text-[#282E3E]">Learn Mode</p>
                <p className="text-xs text-slate-500 mt-0.5">Type answers & repeat missed</p>
              </div>
            </Link>
          </div>

          {/* Interactive Preview Card */}
          {set.cards.length > 0 && (
            <section className="space-y-4">
              <div
                className="perspective-1200 cursor-pointer"
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                aria-label="Preview flashcard, click to flip"
              >
                <div
                  className={`relative w-full min-h-[240px] transition-transform duration-500 transform-style-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  <div className="absolute inset-0 backface-hidden bg-white rounded-2xl border border-slate-200 shadow-sm p-8 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-medium text-slate-400 mb-3">Term</span>
                    <p className="text-2xl font-display font-bold text-[#282E3E] max-w-xl">
                      {set.cards[previewIdx]?.term}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Click card to reveal definition</span>
                    </span>
                  </div>

                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#4255FF] text-white rounded-2xl shadow-sm p-8 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-medium text-white/70 mb-3">Definition</span>
                    <p className="text-lg sm:text-xl font-medium leading-relaxed max-w-xl">
                      {set.cards[previewIdx]?.definition}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setPreviewIdx((i) => Math.max(0, i - 1));
                  }}
                  disabled={previewIdx === 0}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 text-[#282E3E] hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Previous preview card"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-sm font-mono font-semibold text-slate-600 tabular-nums">
                  {previewIdx + 1} / {set.cards.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setPreviewIdx((i) => Math.min(set.cards.length - 1, i + 1));
                  }}
                  disabled={previewIdx === set.cards.length - 1}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 text-[#282E3E] hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Next preview card"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </section>
          )}

          {/* Full Card List */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-display font-bold text-[#282E3E]">
                Terms in this set ({filteredCards.length})
              </h2>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={cardSearch}
                  onChange={(e) => setCardSearch(e.target.value)}
                  placeholder="Search cards in this set..."
                  aria-label="Search cards in this set"
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:border-[#4255FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredCards.map((card, idx) => (
                <div
                  key={card._id || idx}
                  className="bg-white rounded-xl border border-slate-200/90 p-5 grid md:grid-cols-12 gap-4 items-start"
                >
                  <div className="md:col-span-4 font-display font-bold text-[#282E3E] text-base">
                    {card.term}
                  </div>
                  <div className="md:col-span-8 text-sm text-slate-600 leading-relaxed md:border-l md:border-slate-100 md:pl-5">
                    {card.definition}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Delete Study Set"
        description={`Are you sure you want to delete "${set?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Set"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </AppShell>
  );
}
