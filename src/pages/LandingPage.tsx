import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Layers,
  Repeat,
  TrendingUp,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Logo from '../components/Logo';
import { api } from '../services/api';

const HERO_IMG = '/src/assets/images/hero_study_desk_1794990008943.jpg';
const FLASHCARD_IMG = '/src/assets/images/feature_flashcard_flow_1794990010003.jpg';
const QUIZ_IMG = '/src/assets/images/feature_quiz_analytics_1794990008524.jpg';

function IllustrationFrame({
  src,
  alt,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full min-h-[260px] rounded-2xl bg-gradient-to-br from-[#4255FF]/10 via-[#5865F2]/5 to-[#23B26D]/10 border border-slate-200 flex flex-col items-center justify-center p-8 text-center">
        <Layers className="w-10 h-10 text-[#4255FF] mb-3" />
        <p className="font-display font-bold text-[#282E3E]">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover rounded-2xl border border-slate-200/80 shadow-sm"
    />
  );
}

const features = [
  {
    title: '3D Flip Study Mode',
    description:
      'Focus on one concept at a time with tactile 3D card flips, keyboard navigation, shuffle mode, and Known vs. Still Learning tracking.',
    icon: Layers,
  },
  {
    title: 'Instant Multiple-Choice Quizzes',
    description:
      'Turn any flashcard deck into a four-option multiple-choice test with instant answer verification, score percentages, and review.',
    icon: ClipboardCheck,
  },
  {
    title: 'Adaptive Typed Learn Mode',
    description:
      'Practice true active recall by typing definitions from memory. Missed questions automatically return until every term is mastered.',
    icon: Repeat,
  },
  {
    title: 'Personal Progress Analytics',
    description:
      'Monitor your study sets, total flashcards, quiz accuracy, and recently studied decks from a clean personal dashboard.',
    icon: TrendingUp,
  },
];

const steps = [
  {
    num: '01. Build or Browse',
    title: 'Create your own decks or pick from 8 subjects',
    detail:
      'Organize terms and definitions into custom study sets, or open curated public decks covering Computer Science, Java, Python, Math, and Science.',
  },
  {
    num: '02. Active Recall',
    title: 'Flip cards and sort what you know',
    detail:
      'Use 3D Study Mode to flag concepts as Known or Still Learning, then reinforce weaker cards through typed Learn Mode.',
  },
  {
    num: '03. Verify Mastery',
    title: 'Test yourself with instant quizzes',
    detail:
      'Generate randomized four-option quizzes, see immediate feedback on every question, and save your progress over time.',
  },
];

const testimonials = [
  {
    quote:
      'Before StudyMate, I skimmed lecture slides for hours without retaining syntax. Switching to typed Learn Mode cut my Java exam prep time by 40% over three weeks.',
    name: 'Priya Nair',
    role: 'B.Sc. Computer Science Student, State Engineering College',
  },
  {
    quote:
      'Having 3D flashcards, four-option quizzes, and a clean dashboard in one workspace kept our study group consistent across six biology modules this semester.',
    name: 'Daniel Brooks',
    role: 'Pre-Med Undergraduate, Northbridge University',
  },
  {
    quote:
      'Repeating missed cards in Learn Mode forced me to actually recall calculus theorems instead of recognizing them. My midterm score rose from 71% to 92%.',
    name: 'Sofia Alvarez',
    role: 'Applied Mathematics Sophomore, Westlake Institute',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#282E3E] flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#4255FF] tracking-tight">
                Smart Flashcards · Active Recall · Instant Quizzes
              </p>
              <h1 className="mt-3 text-4xl sm:text-5xl font-display font-extrabold text-[#282E3E] tracking-tight leading-[1.12] [text-wrap:balance]">
                Make Learning Simple and Smarter.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                StudyMate gives students a structured workspace to create flashcard decks, practice
                with 3D flip study mode, test retention with multiple-choice quizzes, and track
                mastery across every subject.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#4255FF] hover:bg-[#3445E0] rounded-xl transition-colors shadow-sm whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#282E3E] bg-[#F6F7FB] hover:bg-slate-200/70 border border-slate-200 rounded-xl transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 text-[#4255FF]" />
                  <span>Explore Flashcards</span>
                </Link>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#23B26D] shrink-0" />
                  <span>8 curated academic subjects ready to study</span>
                </div>
                <a
                  href={api.downloadZipUrl}
                  download="studymate.zip"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4255FF] hover:underline whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Full VS Code Project (.zip)</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <IllustrationFrame
                src={HERO_IMG}
                alt="Minimalist student study desk with flashcards, notebook diagrams, and StudyMate laptop view"
                fallbackTitle="StudyMate Workspace Preview"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Learning Metrics Strip */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          <div className="p-6">
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#282E3E] tabular-nums">
              3 Modes
            </p>
            <p className="mt-1 text-sm text-slate-600">Study Flip, MCQ Quiz & Typed Learn</p>
          </div>
          <div className="p-6">
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#4255FF] tabular-nums">
              8 Subjects
            </p>
            <p className="mt-1 text-sm text-slate-600">CS, Java, Python, Web, Math & Science</p>
          </div>
          <div className="p-6">
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#23B26D] tabular-nums">
              64+ Cards
            </p>
            <p className="mt-1 text-sm text-slate-600">Ready-to-study starter flashcards</p>
          </div>
          <div className="p-6">
            <p className="text-2xl sm:text-3xl font-display font-bold text-[#282E3E] tabular-nums">
              100% Free
            </p>
            <p className="mt-1 text-sm text-slate-600">Unlimited private & public sets</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-display font-bold text-[#282E3E] tracking-tight">
            Built around proven active recall workflows
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Every mode inside StudyMate reinforces long-term memory without clutter or distractions.
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-2 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#4255FF]/10 text-[#4255FF] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-display font-bold text-[#282E3E]">{feat.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Visual Showcase */}
        <div className="mt-10 grid lg:grid-cols-2 gap-8 items-stretch">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl mb-5">
              <IllustrationFrame
                src={FLASHCARD_IMG}
                alt="Layered index flashcards rotating smoothly mid-flip"
                fallbackTitle="3D Flashcard Flip"
              />
            </div>
            <div>
              <h3 className="text-xl font-display font-bold text-[#282E3E]">
                Interactive 3D Flashcard Decks
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Click or press Space to flip cards, shuffle card order on demand, and separate
                concepts you know from cards that need another pass.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl mb-5">
              <IllustrationFrame
                src={QUIZ_IMG}
                alt="Interactive multiple choice quiz interface with progress ring"
                fallbackTitle="Quiz & Mastery Tracking"
              />
            </div>
            <div>
              <h3 className="text-xl font-display font-bold text-[#282E3E]">
                Automated Quizzes & Progress Tracking
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Automatically turn any study set into a multiple-choice exam with clear feedback,
                percentage scoring, and persistent progress saved to your profile.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-slate-200/80 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-display font-bold text-[#282E3E] tracking-tight">
              How StudyMate works
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Go from raw lecture notes to exam-ready recall in three straightforward steps.
            </p>
          </div>

          <div className="mt-10 grid md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="pt-4 border-t-2 border-[#4255FF]/30">
                <p className="text-sm font-display font-bold text-[#4255FF]">{step.num}</p>
                <h3 className="mt-2 text-xl font-display font-bold text-[#282E3E]">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-display font-bold text-[#282E3E] tracking-tight">
            Trusted by students preparing for real exams
          </h2>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <blockquote
              key={item.name}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between"
            >
              <p className="text-sm text-slate-700 leading-relaxed">“{item.quote}”</p>
              <footer className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-sm font-display font-bold text-[#282E3E]">{item.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <Logo to="/" size="sm" />
            <p className="mt-2 text-xs text-slate-500">
              StudyMate Smart Learning Platform · Built for focused student recall.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600">
            <Link to="/explore" className="hover:text-[#4255FF] transition-colors">
              Explore Sets
            </Link>
            <Link to="/signup" className="hover:text-[#4255FF] transition-colors">
              Sign Up
            </Link>
            <Link to="/login" className="hover:text-[#4255FF] transition-colors">
              Log In
            </Link>
            <Link to="/dashboard" className="hover:text-[#4255FF] transition-colors">
              Dashboard
            </Link>
            <a
              href={api.downloadZipUrl}
              download="studymate.zip"
              className="inline-flex items-center gap-1.5 text-[#4255FF] font-semibold hover:underline"
            >
              <Download className="w-4 h-4" />
              <span>Download VS Code Zip</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
