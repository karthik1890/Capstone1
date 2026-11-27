export interface Flashcard {
  _id?: string;
  term: string;
  definition: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  bio?: string;
  createdAt: string;
}

export interface StudySet {
  _id: string;
  title: string;
  description: string;
  subject: string;
  cards: Flashcard[];
  userId: string;
  authorName: string;
  isPublic: boolean;
  studyCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressEntry {
  _id: string;
  userId: string;
  studySetId: StudySet | string;
  knownCards: number;
  stillLearningCards: number;
  totalCards: number;
  score: number;
  mode: 'study' | 'quiz' | 'learn';
  lastStudied: string;
}

export interface UserStats {
  totalStudySets: number;
  totalFlashcards: number;
  setsStudied: number;
  averageScore: number;
}

export const SUBJECTS = [
  'Computer Science',
  'Java Programming',
  'Python Programming',
  'HTML and CSS',
  'JavaScript',
  'Mathematics',
  'General Knowledge',
  'Science',
] as const;
