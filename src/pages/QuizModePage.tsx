import { useCallback, useEffect, useState } from 'react';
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
import type { StudySet } from '../types';

interface QuizQuestion {
  term: string;
  correctDefinition: string;
  options: string[];
}

function buildQuiz(set: StudySet): QuizQuestion[] {
  const cards = [...set.cards];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return cards.map((card) => {
    const distractors = set.cards
      .filter((other) => other.definition !== card.definition)
      .map((other) => other.definition);

    // Shuffle distractors
    for (let i = distractors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [distractors[i], distractors[j]] = [distractors[j], distractors[i]];
    }

    const chosenDistractors = distractors.slice(0, 3);
    const options = [card.definition, ...chosenDistractors];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    return {
      term: card.term,
      correctDefinition: card.definition,
      options,
    };
  });
}

export default function QuizModePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [set, setSet] = useState<StudySet | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<{ question: QuizQuestion; selected: string; correct: boolean }[]>([]);
  const [finished, setFinished] = useState(false);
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
        setQuestions(buildQuiz(data));
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load quiz');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const saveScore = useCallback(
    async (correctCount: number, total: number) => {
      if (!user || !set || total === 0) return;
      const percentage = Math.round((correctCount / total) * 100);
      try {
        await api.progress.save({
          studySetId: set._id,
          knownCards: correctCount,
          stillLearningCards: total - correctCount,
          totalCards: total,
          score: percentage,
          mode: 'quiz',
        });
      } catch {
        // Ignore silent save error
      }
    },
    [user, set]
  );

  const handleSubmitAnswer = () => {
    if (!selectedOption || submitted) return;
    const currentQ = questions[currentIdx];
    const isCorrect = selectedOption === currentQ.correctDefinition;
    setSubmitted(true);
    setAnswers((prev) => [...prev, { question: currentQ, selected: selectedOption, correct: isCorrect }]);
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setSubmitted(false);
    } else {
      setFinished(true);
      const correctCount = answers.filter((a) => a.correct).length;
      saveScore(correctCount, questions.length);
    }
  };

  const retryQuiz = () => {
    if (!set) return;
    setQuestions(buildQuiz(set));
    setCurrentIdx(0);
    setSelectedOption(null);
    setSubmitted(false);
    setAnswers([]);
    setFinished(false);
  };

  const correctCount = answers.filter((a) => a.correct).length;
  const percentage = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const currentQ = questions[currentIdx];

  return (
    <AppShell>
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex items-center justify-center gap-3 text-slate-600 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#4255FF]" />
          <span>Generating quiz questions...</span>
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
          {/* Header */}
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
                <p className="text-xs font-semibold text-[#5865F2]">Multiple-Choice Quiz</p>
                <h1 className="text-lg sm:text-xl font-display font-bold text-[#282E3E]">
                  {set.title}
                </h1>
              </div>
            </div>

            {!finished && questions.length > 0 && (
              <span className="text-sm font-mono font-semibold text-slate-600 tabular-nums">
                Question {currentIdx + 1} / {questions.length}
              </span>
            )}
          </div>

          {finished ? (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-5">
                <p className="text-sm font-semibold text-[#4255FF]">Quiz Results</p>
                <h2 className="text-4xl font-display font-extrabold text-[#282E3E] tabular-nums">
                  {percentage}%
                </h2>
                <p className="text-sm text-slate-600 tabular-nums">
                  You answered <strong className="text-[#282E3E]">{correctCount}</strong> out of{' '}
                  <strong className="text-[#282E3E]">{questions.length}</strong> questions correctly.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={retryQuiz}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retry Quiz</span>
                  </button>
                  <Link
                    to={`/sets/${set._id}/study`}
                    className="px-5 py-2.5 text-sm font-semibold text-[#282E3E] bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                  >
                    Review Flashcards
                  </Link>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-display font-bold text-[#282E3E]">Answer Breakdown</h3>
                {answers.map((ans, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-display font-bold text-[#282E3E]">{ans.question.term}</p>
                      {ans.correct ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#23B26D] shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Correct</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 shrink-0">
                          <XCircle className="w-4 h-4" />
                          <span>Incorrect</span>
                        </span>
                      )}
                    </div>
                    {!ans.correct && (
                      <p className="text-xs text-red-600">Your answer: {ans.selected}</p>
                    )}
                    <p className="text-sm text-slate-700">
                      <span className="font-semibold text-[#23B26D]">Correct answer: </span>
                      {ans.question.correctDefinition}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : currentQ ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-medium text-slate-400">Select the matching definition</p>
                <h2 className="mt-2 text-xl sm:text-2xl font-display font-bold text-[#282E3E]">
                  {currentQ.term}
                </h2>
              </div>

              <div className="space-y-3">
                {currentQ.options.map((option, idx) => {
                  const isSelected = selectedOption === option;
                  const isRightAnswer = option === currentQ.correctDefinition;

                  let styleClass =
                    'border-slate-200 bg-[#F6F7FB] hover:border-[#4255FF]/50 hover:bg-white text-[#282E3E]';
                  if (submitted) {
                    if (isRightAnswer) {
                      styleClass = 'border-[#23B26D] bg-[#23B26D]/10 text-[#282E3E]';
                    } else if (isSelected && !isRightAnswer) {
                      styleClass = 'border-red-400 bg-red-50 text-red-800';
                    } else {
                      styleClass = 'border-slate-200 bg-slate-50 text-slate-400';
                    }
                  } else if (isSelected) {
                    styleClass = 'border-[#4255FF] bg-[#4255FF]/8 text-[#282E3E]';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setSelectedOption(option)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start justify-between gap-3 ${styleClass}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="text-sm leading-relaxed">{option}</span>
                      </div>

                      {submitted && isRightAnswer && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#23B26D] shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Correct</span>
                        </span>
                      )}
                      {submitted && isSelected && !isRightAnswer && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 shrink-0">
                          <XCircle className="w-4 h-4" />
                          <span>Incorrect</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                {submitted ? (
                  <>
                    <p className="text-sm font-medium text-slate-600">
                      {selectedOption === currentQ.correctDefinition
                        ? 'Correct! Well done.'
                        : 'Not quite — review the highlighted correct answer above.'}
                    </p>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors shrink-0"
                    >
                      <span>{currentIdx + 1 < questions.length ? 'Next Question' : 'View Results'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-slate-500">Choose one option to continue</span>
                    <button
                      type="button"
                      disabled={!selectedOption}
                      onClick={handleSubmitAnswer}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] disabled:opacity-40 rounded-xl transition-colors"
                    >
                      Submit Answer
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}
