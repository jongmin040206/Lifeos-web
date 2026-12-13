'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLifeOS } from '@/components/LifeOSContext';

function formatMMSS(sec: number) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function WorkoutContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'home';
  const { workouts, toggleWorkoutDone, addWorkoutExercise, updateWorkoutWeight } = useLifeOS();

  const [name, setName] = useState('');
  const [weight, setWeight] = useState('40');
  const [reps, setReps] = useState('12');
  const [restSec, setRestSec] = useState('60');

  // Minimalist Full-Screen Focus Mode
  const [focusOpen, setFocusOpen] = useState(false);
  const [phase, setPhase] = useState<'active' | 'rest'>('active');
  const [exIndex, setExIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [restLeft, setRestLeft] = useState(60);

  useEffect(() => {
    if (!focusOpen) return;
    const timer = setInterval(() => {
      if (phase === 'active') {
        setElapsed((e) => e + 1);
      } else {
        setRestLeft((r) => {
          if (r <= 1) {
            const ex = workouts[exIndex];
            if (ex && currentSet < ex.sets) {
              setCurrentSet((s) => s + 1);
              setPhase('active');
              setElapsed(0);
            } else {
              if (ex && !ex.done) toggleWorkoutDone(ex.id);
              setFocusOpen(false);
            }
            return 0;
          }
          return r - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [focusOpen, phase, exIndex, currentSet, workouts, toggleWorkoutDone]);

  const startFocus = (idx = 0) => {
    setExIndex(idx);
    setCurrentSet(1);
    setPhase('active');
    setElapsed(0);
    setRestLeft(workouts[idx]?.restSec || 60);
    setFocusOpen(true);
  };

  const currentEx = workouts[exIndex];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">운동 · {tab === 'focus' ? '집중 운동' : '오늘의 운동 기록'}</h1>
          <p className="text-xs text-slate-500 mt-1">종목을 완료하면 24시간 계획표의 운동 블록에 자동 반영됩니다.</p>
        </div>
        <button type="button" onClick={() => startFocus(Math.max(0, workouts.findIndex((w) => !w.done)))} className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl">
          집중 운동 시작
        </button>
      </div>

      {tab === 'workout' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            addWorkoutExercise({ name: name.trim(), weight: Number(weight) || 0, reps: Number(reps) || 10, sets: 3, restSec: Number(restSec) || 60 });
            setName('');
          }}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 grid grid-cols-2 sm:grid-cols-5 gap-3"
        >
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="종목명 (예: 바벨 로우)" className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="무게(kg)" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          <input type="number" value={restSec} onChange={(e) => setRestSec(e.target.value)} placeholder="휴식(초)" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl">종목 추가</button>
        </form>
      )}

      <div className="space-y-3">
        {workouts.map((w, idx) => (
          <div key={w.id} className={`bg-white p-4 rounded-2xl border flex items-center justify-between gap-4 ${w.done ? 'border-emerald-200' : 'border-slate-200/80'}`}>
            <label className="flex items-center gap-3 cursor-pointer flex-1">
              <input type="checkbox" checked={w.done} onChange={() => toggleWorkoutDone(w.id)} className="w-5 h-5 rounded border-slate-300 text-emerald-600" />
              <div>
                <div className={`font-bold ${w.done ? 'line-through text-slate-400' : 'text-slate-900'}`}>{w.name}</div>
                <div className="text-xs text-slate-500">{w.weight}kg × {w.reps}회 · {w.sets}세트 · 휴식 {w.restSec}초</div>
              </div>
            </label>
            <button type="button" onClick={() => startFocus(idx)} className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700">
              집중 시작
            </button>
          </div>
        ))}
      </div>

      {/* Minimalist Full-Screen Focus Mode (Tap anywhere to start rest) */}
      {focusOpen && currentEx && (
        <div className={`fixed inset-0 z-[70] flex flex-col text-white select-none transition-colors ${phase === 'rest' ? 'bg-blue-950' : 'bg-slate-950'}`}>
          <div className="px-5 py-4 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-300">{phase === 'rest' ? '휴식 타이머' : '집중 운동 중'}</span>
            <button type="button" onClick={() => setFocusOpen(false)} className="px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-semibold">종료</button>
          </div>

          <div
            onClick={() => {
              if (phase === 'active') {
                setPhase('rest');
                setRestLeft(currentEx.restSec || 60);
              }
            }}
            className="flex-1 flex flex-col items-center justify-center text-center px-6 cursor-pointer"
          >
            <div className={`text-sm font-bold tracking-widest mb-2 ${phase === 'rest' ? 'text-blue-300' : 'text-emerald-400'}`}>
              SET {currentSet} / {currentEx.sets}
            </div>
            <div className="text-4xl sm:text-5xl font-extrabold mb-3">{currentEx.name}</div>
            <div className="text-lg text-slate-400 mb-10">{currentEx.weight}kg × {currentEx.reps}회</div>
            <div className="text-xs uppercase tracking-wider text-slate-500 mb-2">{phase === 'rest' ? '남은 휴식 시간' : '세트 경과 시간'}</div>
            <div className="text-7xl sm:text-8xl font-black tabular-nums">{formatMMSS(phase === 'rest' ? restLeft : elapsed)}</div>
          </div>

          <div className="px-6 py-6 flex items-center justify-center gap-3">
            {phase === 'active' ? (
              <>
                <button type="button" onClick={() => updateWorkoutWeight(currentEx.id, -2.5)} className="px-4 py-2.5 rounded-xl bg-white/10 text-sm font-semibold">-2.5kg</button>
                <button type="button" onClick={() => updateWorkoutWeight(currentEx.id, 2.5)} className="px-4 py-2.5 rounded-xl bg-white/10 text-sm font-semibold">+2.5kg</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => setRestLeft((r) => r + 15)} className="px-4 py-2.5 rounded-xl bg-white/10 text-sm font-semibold">+15초</button>
                <button
                  type="button"
                  onClick={() => {
                    if (currentSet < currentEx.sets) {
                      setCurrentSet((s) => s + 1);
                      setPhase('active');
                      setElapsed(0);
                    } else {
                      if (!currentEx.done) toggleWorkoutDone(currentEx.id);
                      setFocusOpen(false);
                    }
                  }}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-sm font-semibold"
                >
                  휴식 건너뛰기
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function WorkoutPage() {
  return <Suspense fallback={null}><WorkoutContent /></Suspense>;
}
