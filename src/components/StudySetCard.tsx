import { Link } from 'react-router-dom';
import { ArrowRight, Edit3, Trash2, Lock } from 'lucide-react';
import type { StudySet } from '../types';

interface StudySetCardProps {
  set: StudySet;
  isOwner?: boolean;
  onDelete?: (set: StudySet) => void;
}

export default function StudySetCard({ set, isOwner = false, onDelete }: StudySetCardProps) {
  return (
    <article className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between hover:border-[#4255FF]/40 hover:shadow-md transition-all">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="text-[#4255FF] font-semibold truncate">{set.subject}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums whitespace-nowrap">{set.cards.length} cards</span>
          </div>
          {!set.isPublic && (
            <span className="inline-flex items-center gap-1 text-slate-500 shrink-0">
              <Lock className="w-3.5 h-3.5" />
              <span>Private</span>
            </span>
          )}
        </div>

        <Link
          to={`/sets/${set._id}`}
          className="mt-2.5 block text-lg font-display font-bold text-[#282E3E] hover:text-[#4255FF] transition-colors line-clamp-2"
        >
          {set.title}
        </Link>

        <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {set.description || 'Structured flashcards for active recall and self-testing.'}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500 truncate">by {set.authorName}</span>

        <div className="flex items-center gap-2 shrink-0">
          {isOwner && (
            <>
              <Link
                to={`/edit/${set._id}`}
                aria-label={`Edit ${set.title}`}
                className="p-2 rounded-lg text-slate-500 hover:text-[#4255FF] hover:bg-[#4255FF]/10 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </Link>
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(set)}
                  aria-label={`Delete ${set.title}`}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </>
          )}
          <Link
            to={`/sets/${set._id}/study`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Study</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
