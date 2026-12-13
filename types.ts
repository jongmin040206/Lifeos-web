export interface BudgetAccount {
  id: string;
  name: string;
  accountType: 'checking' | 'savings' | 'stock' | 'crypto' | 'card';
  balance: number;
  ticker?: string;
  quantity?: number;
  avgPrice?: number;
  currentPrice?: number;
  isPrimary?: boolean;
}

export interface BudgetTransaction {
  id: string;
  txDate: string;
  budgetMonth: string;
  type: 'income' | 'expense' | 'transfer' | 'asset_sell';
  amount: number;
  title: string;
  mainCategory: string;
  subCategory: string;
  accountName: string;
}

export interface NewsScrap {
  id: string;
  title: string;
  source: string;
  url: string;
  bodyText: string;
  myOpinion: string;
  tags: string[];
  scrapedDate: string;
  aiFeedback?: {
    logic: string;
    polished: string;
    questions: string[];
  };
}

export interface VocabItem {
  id: string;
  word: string;
  meaning: string;
  status: 'learning' | 'memorized';
  sourceTitle: string;
}

export interface ScheduleSubtask {
  id: string;
  title: string;
  done: boolean;
}

export interface ScheduleBlock {
  id: string;
  title: string;
  startHour: number;
  endHour: number;
  color: string;
  done: boolean;
  linkedModule?: 'workout' | 'reading' | 'archive' | 'budget';
  subtasks: ScheduleSubtask[];
}

export interface WorkoutExercise {
  id: string;
  name: string;
  weight: number;
  reps: number;
  sets: number;
  restSec: number;
  done: boolean;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  category: string;
  status: 'wishlist' | 'reading' | 'completed';
  currentPage: number;
  totalPages: number;
  review?: string;
}
