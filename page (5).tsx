'use client';

import React, { Suspense, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useLifeOS } from '@/components/LifeOSContext';
import { CircularClock } from '@/components/CircularClock';

function RoutineContent() {
  const { scheduleBlocks, toggleScheduleBlock, toggleScheduleSubtask } = useLifeOS();
  const [expandedId, setExpandedId] = useState<string | null>('blk-6');

  const totalUnits = scheduleBlocks.reduce((s, b) => s + (b.subtasks.length || 1), 0) || 1;
  const doneUnits = scheduleBlocks.reduce(
    (s, b) => s + (b.subtasks.length > 0 ? b.subtasks.filter((x) => x.done).length : b.done ? 1 : 0),
    0
  );
  const pct = Math.round((doneUnits / totalUnits) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">루틴 &amp; 24시간 계획표</h1>
        <p className="text-xs text-slate-500 mt-1">큰 블록 이름을 클릭하면 상세 할 일이 펼쳐지며, 운동 기록은 자동 연동됩니다.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80">
          <h2 className="text-base font-bold text-slate-900 mb-4">24시간 원형 계획표</h2>
          <CircularClock
            blocks={scheduleBlocks}
            pct={pct}
            onSelectBlock={(id) => setExpandedId((prev) => (prev === id ? null : id))}
          />
        </div>

        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 space-y-2.5">
          <h2 className="text-base font-bold text-slate-900 mb-3">시간표 &amp; 상세 실행 투두</h2>
          {scheduleBlocks.map((b) => {
            const hasSub = b.subtasks.length > 0;
            const doneCnt = b.subtasks.filter((s) => s.done).length;
            const isDone = hasSub ? doneCnt === b.subtasks.length : b.done;
            const isOpen = expandedId === b.id;

            return (
              <div key={b.id} className={`rounded-xl border p-3.5 transition-colors ${isOpen ? 'border-blue-300 bg-blue-50/20' : 'border-slate-200/80 bg-white'}`}>
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => hasSub && setExpandedId(isOpen ? null : b.id)}
                    className="flex-1 flex items-center gap-2.5 text-left"
                  >
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: b.color }} />
                    <div>
                      <div className="text-sm font-bold text-slate-800">{b.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {String(b.startHour).padStart(2, '0')}:00–{String(b.endHour).padStart(2, '0')}:00
                      </div>
                    </div>
                  </button>

                  {hasSub ? (
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${isDone ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        ({doneCnt}/{b.subtasks.length})
                      </span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleScheduleBlock(b.id)}
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                    >
                      {isDone ? '완료' : '미완료'}
                    </button>
                  )}
                </div>

                {hasSub && isOpen && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 pl-4">
                    {b.subtasks.map((st) => (
                      <label key={st.id} className="flex items-center gap-2.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={st.done}
                          onChange={() => toggleScheduleSubtask(b.id, st.id)}
                          className="w-4 h-4 rounded border-slate-300 text-blue-600"
                        />
                        <span className={st.done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}>
                          {st.title}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function RoutinePage() {
  return <Suspense fallback={null}><RoutineContent /></Suspense>;
}
