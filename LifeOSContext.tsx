'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACCOUNTS,
  INITIAL_BOOKS,
  INITIAL_RECOMMENDED_NEWS,
  INITIAL_SCHEDULE,
  INITIAL_SCRAPS,
  INITIAL_TRANSACTIONS,
  INITIAL_VOCAB,
  INITIAL_WORKOUTS,
} from '@/lib/mock-data';
import type {
  BookItem,
  BudgetAccount,
  BudgetTransaction,
  NewsScrap,
  ScheduleBlock,
  VocabItem,
  WorkoutExercise,
} from '@/lib/types';

interface LifeOSContextValue {
  accounts: BudgetAccount[];
  transactions: BudgetTransaction[];
  addTransaction: (tx: Omit<BudgetTransaction, 'id'>) => void;
  recommendedNews: typeof INITIAL_RECOMMENDED_NEWS & { scrapped: boolean };
  scraps: NewsScrap[];
  vocab: VocabItem[];
  scrapRecommendedNews: (opinion?: string) => void;
  addVocab: (word: string, meaning: string, sourceTitle: string) => void;
  toggleVocabStatus: (id: string) => void;
  scheduleBlocks: ScheduleBlock[];
  toggleScheduleBlock: (blockId: string) => void;
  toggleScheduleSubtask: (blockId: string, subtaskId: string) => void;
  workouts: WorkoutExercise[];
  toggleWorkoutDone: (id: string) => void;
  addWorkoutExercise: (ex: Omit<WorkoutExercise, 'id' | 'done'>) => void;
  updateWorkoutWeight: (id: string, delta: number) => void;
  books: BookItem[];
  updateBookPage: (id: string, nextPage: number) => void;
  addBook: (book: Omit<BookItem, 'id'>) => void;
}

const LifeOSContext = createContext<LifeOSContextValue | null>(null);

export function LifeOSProvider({ children }: { children: React.ReactNode }) {
  const [accounts] = useState<BudgetAccount[]>(INITIAL_ACCOUNTS);
  const [transactions, setTransactions] = useState<BudgetTransaction[]>(INITIAL_TRANSACTIONS);
  const [recommendedNews, setRecommendedNews] = useState({ ...INITIAL_RECOMMENDED_NEWS, scrapped: false });
  const [scraps, setScraps] = useState<NewsScrap[]>(INITIAL_SCRAPS);
  const [vocab, setVocab] = useState<VocabItem[]>(INITIAL_VOCAB);
  const [scheduleBlocks, setScheduleBlocks] = useState<ScheduleBlock[]>(INITIAL_SCHEDULE);
  const [workouts, setWorkouts] = useState<WorkoutExercise[]>(INITIAL_WORKOUTS);
  const [books, setBooks] = useState<BookItem[]>(INITIAL_BOOKS);

  // 운동 기록 변경 시 24시간 계획표의 workout 블록 자동 동기화
  useEffect(() => {
    setScheduleBlocks((prev) =>
      prev.map((blk) => {
        if (blk.linkedModule !== 'workout') return blk;
        const subtasks = workouts.map((w) => ({
          id: `sync-${w.id}`,
          title: `${w.name} (${w.weight}kg × ${w.reps}회)`,
          done: w.done,
        }));
        return {
          ...blk,
          subtasks,
          done: subtasks.length > 0 && subtasks.every((s) => s.done),
        };
      })
    );
  }, [workouts]);

  const addTransaction = (tx: Omit<BudgetTransaction, 'id'>) => {
    setTransactions((prev) => [{ ...tx, id: `tx-${Date.now()}` }, ...prev]);
  };

  const scrapRecommendedNews = (opinion = '') => {
    if (recommendedNews.scrapped) return;
    setRecommendedNews((prev) => ({ ...prev, scrapped: true }));
    setScraps((prev) => [
      {
        id: `sc-${Date.now()}`,
        title: recommendedNews.title,
        source: recommendedNews.source,
        url: 'https://news.google.com',
        bodyText: recommendedNews.summary,
        myOpinion: opinion || '오늘의 추천 경제 뉴스 스크랩 완료.',
        tags: [recommendedNews.topic],
        scrapedDate: recommendedNews.date,
      },
      ...prev,
    ]);
  };

  const addVocab = (word: string, meaning: string, sourceTitle: string) => {
    setVocab((prev) => [
      { id: `v-${Date.now()}`, word, meaning, status: 'learning', sourceTitle },
      ...prev,
    ]);
  };

  const toggleVocabStatus = (id: string) => {
    setVocab((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: v.status === 'learning' ? 'memorized' : 'learning' } : v))
    );
  };

  const toggleScheduleBlock = (blockId: string) => {
    setScheduleBlocks((prev) => prev.map((b) => (b.id === blockId ? { ...b, done: !b.done } : b)));
  };

  const toggleScheduleSubtask = (blockId: string, subtaskId: string) => {
    const targetBlock = scheduleBlocks.find((b) => b.id === blockId);
    if (targetBlock?.linkedModule === 'workout' && subtaskId.startsWith('sync-')) {
      const wid = subtaskId.replace('sync-', '');
      toggleWorkoutDone(wid);
      return;
    }
    setScheduleBlocks((prev) =>
      prev.map((b) =>
        b.id !== blockId
          ? b
          : {
              ...b,
              subtasks: b.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)),
            }
      )
    );
  };

  const syncWorkoutServer = async (nextWorkouts: WorkoutExercise[]) => {
    try {
      await fetch('/api/sync/workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workoutDate: new Date().toISOString().slice(0, 10),
          title: '등 · 이두',
          exercises: nextWorkouts,
        }),
      });
    } catch {
      // 오프라인/데모 환경에서는 로컬 상태 유지
    }
  };

  const toggleWorkoutDone = (id: string) => {
    setWorkouts((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, done: !w.done } : w));
      void syncWorkoutServer(next);
      return next;
    });
  };

  const addWorkoutExercise = (ex: Omit<WorkoutExercise, 'id' | 'done'>) => {
    setWorkouts((prev) => {
      const next = [...prev, { ...ex, id: `w-${Date.now()}`, done: false }];
      void syncWorkoutServer(next);
      return next;
    });
  };

  const updateWorkoutWeight = (id: string, delta: number) => {
    setWorkouts((prev) =>
      prev.map((w) => (w.id === id ? { ...w, weight: Math.max(0, w.weight + delta) } : w))
    );
  };

  const updateBookPage = (id: string, nextPage: number) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const clamped = Math.max(0, Math.min(b.totalPages, nextPage));
        return { ...b, currentPage: clamped, status: clamped >= b.totalPages ? 'completed' : 'reading' };
      })
    );
  };

  const addBook = (book: Omit<BookItem, 'id'>) => {
    setBooks((prev) => [{ ...book, id: `b-${Date.now()}` }, ...prev]);
  };

  return (
    <LifeOSContext.Provider
      value={{
        accounts,
        transactions,
        addTransaction,
        recommendedNews,
        scraps,
        vocab,
        scrapRecommendedNews,
        addVocab,
        toggleVocabStatus,
        scheduleBlocks,
        toggleScheduleBlock,
        toggleScheduleSubtask,
        workouts,
        toggleWorkoutDone,
        addWorkoutExercise,
        updateWorkoutWeight,
        books,
        updateBookPage,
        addBook,
      }}
    >
      {children}
    </LifeOSContext.Provider>
  );
}

export function useLifeOS() {
  const ctx = useContext(LifeOSContext);
  if (!ctx) throw new Error('useLifeOS must be used inside LifeOSProvider');
  return ctx;
}
