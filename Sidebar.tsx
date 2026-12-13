'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  Dumbbell,
  Layers,
  LayoutDashboard,
  Menu,
  Newspaper,
  Wallet,
  X,
} from 'lucide-react';
import { useLifeOS } from './LifeOSContext';

const NAV_TREE = [
  { href: '/', label: '홈 대시보드', icon: LayoutDashboard, subtabs: [] },
  {
    href: '/budget',
    label: '가계부',
    icon: Wallet,
    subtabs: [
      { id: 'home', label: '가계부 홈' },
      { id: 'ledger', label: '가계부 작성' },
      { id: 'monthly', label: '월간 가계부' },
      { id: 'categories', label: '카테고리' },
      { id: 'accounts', label: '계좌/자산' },
    ],
  },
  {
    href: '/archive',
    label: '아카이브',
    icon: Newspaper,
    subtabs: [
      { id: 'home', label: '아카이브 홈' },
      { id: 'scraps', label: '스크랩 목록' },
      { id: 'insights', label: '인사이트 노트' },
      { id: 'vocab', label: '단어노트' },
      { id: 'topics', label: '주제/태그 관리' },
    ],
  },
  {
    href: '/routine',
    label: '루틴 & 회고',
    icon: Clock,
    subtabs: [
      { id: 'home', label: '24시간 계획표' },
      { id: 'todos', label: '기간별 투두리스트' },
      { id: 'routines', label: '루틴 트래커' },
      { id: 'reflections', label: '회고 아카이브' },
    ],
  },
  {
    href: '/workout',
    label: '운동',
    icon: Dumbbell,
    subtabs: [
      { id: 'home', label: '운동 대시보드' },
      { id: 'workout', label: '오늘의 운동 기록' },
      { id: 'focus', label: '집중 운동' },
      { id: 'analytics', label: '성장 그래프 · 인바디' },
      { id: 'routines', label: '루틴 · 종목 관리' },
    ],
  },
  {
    href: '/reading',
    label: '독서',
    icon: BookOpen,
    subtabs: [
      { id: 'home', label: '서재 홈' },
      { id: 'library', label: '내 서재 (책장)' },
      { id: 'notes', label: '독서 노트 · 밑줄' },
      { id: 'stats', label: '독서 통계 · 캘린더' },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || 'home';
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scheduleBlocks } = useLifeOS();

  const totalUnits = scheduleBlocks.reduce((s, b) => s + (b.subtasks.length || 1), 0) || 1;
  const doneUnits = scheduleBlocks.reduce(
    (s, b) => s + (b.subtasks.length > 0 ? b.subtasks.filter((x) => x.done).length : b.done ? 1 : 0),
    0
  );
  const pct = Math.round((doneUnits / totalUnits) * 100);

  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100"
            aria-label="메뉴 열기"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-slate-900">LifeOS</span>
        </div>
        <Link href="/" className="text-xs font-semibold text-blue-600 px-2.5 py-1.5 rounded-lg bg-blue-50">
          홈
        </Link>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/90 flex flex-col transform transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 flex items-center justify-between border-b border-slate-100">
          <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-base leading-tight">LifeOS</div>
              <div className="text-[11px] text-slate-500">올인원 자기계발 OS</div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_TREE.map((mod) => {
            const isCurrent = pathname === mod.href;
            const Icon = mod.icon;
            return (
              <div key={mod.href}>
                <Link
                  href={mod.href}
                  onClick={() => setMobileOpen(false)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors ${
                    isCurrent
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{mod.label}</span>
                  </span>
                  {mod.subtabs.length > 0 &&
                    (isCurrent ? (
                      <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                    ))}
                </Link>

                {isCurrent && mod.subtabs.length > 0 && (
                  <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-0.5">
                    {mod.subtabs.map((sub) => {
                      const subActive = currentTab === sub.id;
                      return (
                        <Link
                          key={sub.id}
                          href={`${mod.href}?tab=${sub.id}`}
                          onClick={() => setMobileOpen(false)}
                          className={`block px-3 py-2 rounded-lg text-xs transition-colors ${
                            subActive
                              ? 'bg-blue-50 text-blue-700 font-bold'
                              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium'
                          }`}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-500">오늘 일정 달성률</span>
              <span className="font-bold text-blue-600">{pct}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
