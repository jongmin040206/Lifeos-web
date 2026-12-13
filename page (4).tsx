'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { useLifeOS } from '@/components/LifeOSContext';

function ArchiveContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'home';
  const { recommendedNews, scraps, vocab, scrapRecommendedNews, addVocab, toggleVocabStatus } = useLifeOS();

  const [opinion, setOpinion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{ logic?: string; polished?: string; questions?: string[] } | null>(null);
  const [blurMeaning, setBlurMeaning] = useState(false);
  const [newWord, setNewWord] = useState('');

  const requestAiFeedback = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'news',
          title: recommendedNews.title,
          content: recommendedNews.summary,
          opinion,
        }),
      });
      setAiResult(await res.json());
    } finally {
      setAiLoading(false);
    }
  };

  const lookupAndAddWord = async () => {
    if (!newWord.trim()) return;
    const res = await fetch('/api/ai/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'vocab', word: newWord.trim(), content: recommendedNews.summary }),
    });
    const data = await res.json();
    addVocab(newWord.trim(), data.meaning || '경제 용어 설명', recommendedNews.title);
    setNewWord('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">아카이브 · {tab === 'vocab' ? '단어노트' : tab === 'scraps' ? '스크랩 목록' : '추천 경제 뉴스 & 인사이트'}</h1>
        <p className="text-xs text-slate-500 mt-1">매일 오전 7시(KST) 추천 경제 뉴스와 Gemini AI 피드백, 단어노트를 관리합니다.</p>
      </div>

      {tab === 'vocab' ? (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2 flex-1 max-w-md">
              <input value={newWord} onChange={(e) => setNewWord(e.target.value)} placeholder="모르는 경제 용어 입력..." className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              <button type="button" onClick={lookupAndAddWord} className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl">AI 뜻 찾기 · 저장</button>
            </div>
            <button type="button" onClick={() => setBlurMeaning((v) => !v)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">
              {blurMeaning ? '뜻 보이기' : '뜻 가리기 (복습)'}
            </button>
          </div>
          <div className="space-y-2.5">
            {vocab.map((v) => (
              <div key={v.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-4">
                <div>
                  <div className="font-bold text-slate-900 text-sm">{v.word}</div>
                  <div className={`text-xs text-slate-600 mt-1 transition-all ${blurMeaning ? 'blur-sm hover:blur-none' : ''}`}>{v.meaning}</div>
                  <div className="text-[11px] text-slate-400 mt-1">출처: {v.sourceTitle}</div>
                </div>
                <button type="button" onClick={() => toggleVocabStatus(v.id)} className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${v.status === 'memorized' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {v.status === 'memorized' ? '암기 완료' : '학습 중'}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
              <Sparkles className="w-3.5 h-3.5" /> 오늘의 추천 경제 뉴스 · {recommendedNews.source}
            </span>
            <h2 className="text-lg font-bold text-slate-900">{recommendedNews.title}</h2>
            <p className="text-sm text-slate-600">{recommendedNews.summary}</p>
            <textarea
              rows={3}
              value={opinion}
              onChange={(e) => setOpinion(e.target.value)}
              placeholder="이 기사에 대한 내 생각과 투자/업무 인사이트를 적어보세요..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => scrapRecommendedNews(opinion)} className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl">
                {recommendedNews.scrapped ? '스크랩 완료됨' : '스크랩 저장'}
              </button>
              <button type="button" onClick={requestAiFeedback} disabled={aiLoading} className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl">
                {aiLoading ? 'Gemini 분석 중...' : 'Gemini AI 피드백 받기'}
              </button>
            </div>
            {aiResult && (
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 space-y-2 text-xs text-slate-700">
                <div><strong className="text-blue-700">관점·논리:</strong> {aiResult.logic}</div>
                <div><strong className="text-blue-700">문장 다듬기:</strong> {aiResult.polished}</div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 space-y-3">
            <h3 className="text-base font-bold text-slate-900">스크랩 목록 ({scraps.length})</h3>
            {scraps.map((s) => (
              <div key={s.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-sm font-bold text-slate-800">{s.title}</div>
                <p className="text-xs text-slate-500 mt-1">{s.myOpinion}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ArchivePage() {
  return <Suspense fallback={null}><ArchiveContent /></Suspense>;
}
