export interface Flashcard {
  _id: string;
  term: string;
  definition: string;
}

export interface UserRecord {
  _id: string;
  username: string;
  email: string;
  password: string;
  bio: string;
  createdAt: string;
}

export interface StudySetRecord {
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

export interface ProgressRecord {
  _id: string;
  userId: string;
  studySetId: string;
  knownCards: number;
  stillLearningCards: number;
  totalCards: number;
  score: number;
  mode: 'study' | 'quiz' | 'learn';
  lastStudied: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  studySets: StudySetRecord[];
  progress: ProgressRecord[];
}
