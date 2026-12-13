'use client';

import React, { Suspense, useState } from 'react';
import { useLifeOS } from '@/components/LifeOSContext';

function ReadingContent() {
  const { books, updateBookPage, addBook } = useLifeOS();
  const [pageDrafts, setPageDrafts] = useState<Record<string, string>>({});
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newTotal, setNewTotal] = useState('320');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">독서 서재</h1>
        <p className="text-xs text-slate-500 mt-1">현재 페이지를 입력하면 완독률과 홈 대시보드가 즉시 업데이트됩니다.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!newTitle.trim()) return;
          addBook({
            title: newTitle.trim(),
            author: newAuthor.trim() || '저자 미상',
            category: '경제/투자',
            status: 'reading',
            currentPage: 0,
            totalPages: Math.max(1, Number(newTotal) || 300),
          });
          setNewTitle('');
          setNewAuthor('');
        }}
        className="bg-white p-5 rounded-2xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-4 gap-3"
      >
        <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="새 책 제목" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        <input value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} placeholder="저자" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        <input type="number" value={newTotal} onChange={(e) => setNewTotal(e.target.value)} placeholder="전체 페이지" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl">+ 새 책 등록</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {books.map((b) => {
          const pct = Math.min(100, Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100));
          const draft = pageDrafts[b.id] ?? String(b.currentPage);
          return (
            <div key={b.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">{b.category}</span>
                  <h2 className="text-base font-bold text-slate-900 mt-1">{b.title}</h2>
                  <p className="text-xs text-slate-500">{b.author}</p>
                </div>
                <span className="text-sm font-bold text-violet-600">{pct}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-violet-500 rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="number"
                  value={draft}
                  onChange={(e) => setPageDrafts((p) => ({ ...p, [b.id]: e.target.value }))}
                  className="w-24 px-3 py-1.5 rounded-xl border border-slate-200 text-sm font-bold text-center"
                />
                <span className="text-xs text-slate-400">/ {b.totalPages}p</span>
                <button
                  type="button"
                  onClick={() => updateBookPage(b.id, Number(draft) || 0)}
                  className="ml-auto px-4 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-xl"
                >
                  업데이트
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ReadingPage() {
  return <Suspense fallback={null}><ReadingContent /></Suspense>;
}
