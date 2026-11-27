import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { SUBJECTS, type Flashcard } from '../types';

export default function CreateSetPage() {
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [isPublic, setIsPublic] = useState(true);
  const [cards, setCards] = useState<Flashcard[]>([
    { term: '', definition: '' },
    { term: '', definition: '' },
  ]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function loadExisting() {
      setLoading(true);
      try {
        const existing = await api.sets.getById(id!);
        if (!active) return;
        setTitle(existing.title);
        setDescription(existing.description);
        setSubject(existing.subject);
        setIsPublic(existing.isPublic);
        setCards(
          existing.cards.length > 0
            ? existing.cards.map((c) => ({ _id: c._id, term: c.term, definition: c.definition }))
            : [{ term: '', definition: '' }]
        );
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load study set');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadExisting();
    return () => {
      active = false;
    };
  }, [id]);

  const handleCardChange = (index: number, field: 'term' | 'definition', value: string) => {
    setCards((prev) =>
      prev.map((card, i) => (i === index ? { ...card, [field]: value } : card))
    );
  };

  const addCard = () => {
    setCards((prev) => [...prev, { term: '', definition: '' }]);
  };

  const removeCard = (index: number) => {
    if (cards.length <= 1) {
      showToast('A study set needs at least one flashcard.', 'error');
      return;
    }
    setCards((prev) => prev.filter((_, i) => i !== index));
  };

  const moveCard = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= cards.length) return;
    setCards((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter a title for your study set.');
      return;
    }

    const validCards = cards
      .map((c) => ({ term: c.term.trim(), definition: c.definition.trim() }))
      .filter((c) => c.term && c.definition);

    if (validCards.length === 0) {
      setError('Please complete at least one flashcard with both a term and definition.');
      return;
    }

    setSaving(true);
    try {
      if (isEditing && id) {
        const updated = await api.sets.update(id, {
          title: title.trim(),
          description: description.trim(),
          subject,
          isPublic,
          cards: validCards,
        });
        showToast('Study set updated successfully!');
        navigate(`/sets/${updated._id}`);
      } else {
        const created = await api.sets.create({
          title: title.trim(),
          description: description.trim(),
          subject,
          isPublic,
          cards: validCards,
        });
        showToast('Study set created!');
        navigate(`/sets/${created._id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save study set');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#282E3E]">
              {isEditing ? 'Edit Study Set' : 'Create a New Study Set'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Add a title, subject, and as many question-and-answer flashcards as you need.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
            <span>Loading flashcard editor...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Metadata Card */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
              <div>
                <label htmlFor="set-title" className="block text-sm font-medium text-[#282E3E] mb-1.5">
                  Study Set Title
                </label>
                <input
                  id="set-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder='e.g., "JavaScript Async & Event Loop"'
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="set-description"
                  className="block text-sm font-medium text-[#282E3E] mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="set-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly describe what concepts or exam topics this deck covers..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label
                    htmlFor="set-subject"
                    className="block text-sm font-medium text-[#282E3E] mb-1.5"
                  >
                    Subject Category
                  </label>
                  <select
                    id="set-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
                  >
                    {SUBJECTS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-slate-200 bg-[#F6F7FB] cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-[#282E3E]">Public Study Set</p>
                      <p className="text-xs text-slate-500">
                        {isPublic ? 'Visible in Explore' : 'Private to your account'}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                      className="w-4 h-4 accent-[#4255FF] rounded"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Cards List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-display font-bold text-[#282E3E]">
                  Flashcards ({cards.length})
                </h2>
                <button
                  type="button"
                  onClick={addCard}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#4255FF] bg-[#4255FF]/10 hover:bg-[#4255FF]/15 rounded-xl transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Card</span>
                </button>
              </div>

              {cards.map((card, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                      Card {index + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveCard(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move card ${index + 1} up`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#282E3E] hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveCard(index, 1)}
                        disabled={index === cards.length - 1}
                        aria-label={`Move card ${index + 1} down`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#282E3E] hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCard(index)}
                        aria-label={`Delete card ${index + 1}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        Term / Question
                      </label>
                      <textarea
                        rows={2}
                        value={card.term}
                        onChange={(e) => handleCardChange(index, 'term', e.target.value)}
                        placeholder="Enter term or question..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        Definition / Answer
                      </label>
                      <textarea
                        rows={2}
                        value={card.definition}
                        onChange={(e) => handleCardChange(index, 'definition', e.target.value)}
                        placeholder="Enter definition or answer..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F6F7FB] focus:bg-white focus:border-[#4255FF] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addCard}
                className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#4255FF] text-sm font-semibold text-slate-600 hover:text-[#4255FF] bg-white/70 hover:bg-white transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Card</span>
              </button>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-5 py-2.5 text-sm font-semibold text-[#282E3E] bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] disabled:opacity-60 rounded-xl transition-colors shadow-sm"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{isEditing ? 'Update Study Set' : 'Save Study Set'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
