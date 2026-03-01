
export type Language = 'en' | 'hi';

export enum Subject {
  GK = 'General Knowledge',
  HINDI = 'General Hindi',
  NUMERICAL = 'Numerical Ability',
  REASONING = 'Mental Aptitude & Reasoning'
}

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export enum SessionMode {
  NEW = 'Fresh Prep (New)',
  MISTAKES = 'Mistake Review',
  MIXED = 'Battle Mix (Mixed)'
}

export interface Question {
  id: string;
  subject: Subject;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface SubjectBreakdown {
  [Subject.GK]: number;
  [Subject.HINDI]: number;
  [Subject.NUMERICAL]: number;
  [Subject.REASONING]: number;
}

export interface HistoryItem {
  date: string;
  score: number;
  subject: string;
  breakdown?: SubjectBreakdown;
}

export interface UserProgress {
  userId: string;
  userName?: string;
  completedQuestions: string[];
  mistakeQuestions: Question[]; 
  bookmarks: Question[];
  performance: {
    [key in Subject]: number;
  };
  history: HistoryItem[];
}
