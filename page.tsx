'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronRight, Clock, Dumbbell, Newspaper, Sparkles, Wallet } from 'lucide-react';
import { useLifeOS } from '@/components/LifeOSContext';
import { CircularClock } from '@/components/CircularClock';

export default function HomeDashboardPage() {
  const { scheduleBlocks, workouts, books, transactions, recommendedNews, scraps } = useLifeOS();

  const totalUnits = scheduleBlocks.reduce((s, b) => s + (b.subtasks.length || 1), 0) || 1;
  const doneUnits = scheduleBlocks.reduce(
    (s, b) => s + (b.subtasks.length > 0 ? b.subtasks.filter((x) => x.done).length : b.done ? 1 : 0),
    0
  );
  const doneBlocks = scheduleBlocks.filter((b) =>
    b.subtasks.length > 0 ? b.subtasks.every((s) => s.done) : b.done
  ).length;
  const routinePct = Math.round((doneUnits / totalUnits) * 100);

  const wDone = workouts.filter((w) => w.done).length;
  const wPct = Math.round((wDone / Math.max(1, workouts.length)) * 100);

  const readingBooks = books.filter((b) => b.status === 'reading');
  const primaryBook = readingBooks[0] || books[0];
  const primaryBookPct = primaryBook
    ? Math.min(100, Math.round((primaryBook.currentPage / Math.max(1, primaryBook.totalPages)) * 100))
    : 0;

  const monthlyBudget = 1500000;
  const spent =
    982600 +
    transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  const budgetPct = Math.min(100, Math.round((spent / monthlyBudget) * 100));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-blue-600 mb-1">2026년 12월 12일 토요일</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">오늘의 LifeOS 현황</h1>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 self-start">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>기록은 각 상세 탭에서 진행하고, 여기서는 한눈에 확인하세요</span>
        </div>
      </div>

      {/* 5-Module Clean Status Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Link href="/routine" className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">계획표 · 루틴</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{routinePct}%</div>
          <div className="text-xs text-slate-500 mt-1">{doneBlocks} / {scheduleBlocks.length} 블록 완료</div>
          <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${routinePct}%` }} />
          </div>
        </Link>

        <Link href="/workout" className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">운동</span>
            <Dumbbell className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{wDone} / {workouts.length}</div>
          <div className="text-xs text-slate-500 mt-1">등 · 이두 {wDone === workouts.length ? '완료' : '진행 중'}</div>
          <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${wPct}%` }} />
          </div>
        </Link>

        <Link href="/reading" className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-violet-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">독서</span>
            <BookOpen className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{primaryBookPct}%</div>
          <div className="text-xs text-slate-500 mt-1 truncate">{primaryBook?.title} · {primaryBook?.currentPage}p</div>
          <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-violet-500 rounded-full" style={{ width: `${primaryBookPct}%` }} />
          </div>
        </Link>

        <Link href="/budget" className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-sky-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">가계부</span>
            <Wallet className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{budgetPct}%</div>
          <div className="text-xs text-slate-500 mt-1">잔여 {Math.max(0, monthlyBudget - spent).toLocaleString('ko-KR')}원</div>
          <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-sky-500 rounded-full" style={{ width: `${budgetPct}%` }} />
          </div>
        </Link>

        <Link href="/archive" className="col-span-2 lg:col-span-1 bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">아카이브</span>
            <Newspaper className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600">{scraps.length}편 스크랩</div>
          <div className="text-xs text-slate-500 mt-1">{recommendedNews.scrapped ? '오늘 뉴스 완료' : '07:00 뉴스 대기'}</div>
          <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-amber-400 rounded-full" style={{ width: recommendedNews.scrapped ? '100%' : '50%' }} />
          </div>
        </Link>
      </section>

      {/* Main 2-Column Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">오늘의 24시간 계획표</h2>
              <p className="text-xs text-slate-500 mt-0.5">시간대별 진행 현황을 한눈에 확인합니다.</p>
            </div>
            <Link href="/routine" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              <span>상세 편집</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5">
              <CircularClock blocks={scheduleBlocks} pct={routinePct} />
            </div>
            <div className="md:col-span-7 space-y-2">
              {scheduleBlocks.map((b) => {
                const hasSub = b.subtasks.length > 0;
                const doneCnt = b.subtasks.filter((s) => s.done).length;
                const isDone = hasSub ? doneCnt === b.subtasks.length : b.done;
                return (
                  <div key={b.id} className="flex items-center justify-between gap-3 py-2 px-3 rounded-xl bg-slate-50/70 border border-slate-100">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: b.color }} />
                      <span className="text-sm font-semibold text-slate-800 truncate">{b.title}</span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {String(b.startHour).padStart(2, '0')}:00–{String(b.endHour).padStart(2, '0')}:00
                      </span>
                    </div>
                    <span className={`shrink-0 whitespace-nowrap text-xs font-bold px-2 py-0.5 rounded-full ${isDone ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {hasSub ? `(${doneCnt}/${b.subtasks.length})` : isDone ? '완료' : '미완료'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <div className="xl:col-span-5 space-y-5">
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-bold text-slate-900">오늘의 운동</span>
                <Link href="/workout?tab=workout" className="text-xs font-semibold text-slate-500 hover:text-emerald-600 flex items-center">
                  기록하기 <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                <div className="flex justify-between text-sm font-bold text-slate-800 mb-2">
                  <span>등 · 이두</span>
                  <span className="text-emerald-600">{wDone} / {workouts.length} 종목</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${wPct}%` }} />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-bold text-slate-900">읽고 있는 책</span>
                <Link href="/reading" className="text-xs font-semibold text-slate-500 hover:text-violet-600 flex items-center">
                  서재 열기 <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="space-y-2.5">
                {readingBooks.map((b) => {
                  const p = Math.min(100, Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100));
                  return (
                    <div key={b.id} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1.5">
                        <span className="truncate pr-2">{b.title}</span>
                        <span className="text-violet-600 shrink-0">{b.currentPage}/{b.totalPages}p ({p}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-violet-500 rounded-full" style={{ width: `${p}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">
                <Sparkles className="w-3 h-3" /> 오늘의 추천 경제 뉴스 · 07:00
              </span>
              <Link href="/archive" className="text-xs font-semibold text-slate-500 hover:text-amber-600 flex items-center">
                아카이브 <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-snug">{recommendedNews.title}</p>
            <p className="text-xs text-slate-500 mt-1.5">
              {recommendedNews.source} · {recommendedNews.scrapped ? '스크랩 완료' : '스크랩 대기'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
