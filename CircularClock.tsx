'use client';

import React from 'react';
import type { ScheduleBlock } from '@/lib/types';

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, rOuter: number, rInner: number, startHour: number, endHour: number) {
  const startAngle = (startHour / 24) * 360;
  const endAngle = (endHour / 24) * 360 - 1.2;
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p3 = polarToCartesian(cx, cy, rInner, endAngle);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x} ${p4.y} Z`;
}

export function CircularClock({
  blocks,
  pct,
  onSelectBlock,
}: {
  blocks: ScheduleBlock[];
  pct: number;
  onSelectBlock?: (id: string) => void;
}) {
  return (
    <div className="relative w-52 h-52 mx-auto">
      <svg viewBox="0 0 240 240" className="w-full h-full">
        <circle cx="120" cy="120" r="92" fill="none" stroke="#f1f5f9" strokeWidth="24" />
        {blocks.map((b) => {
          const isDone = b.subtasks.length > 0 ? b.subtasks.every((s) => s.done) : b.done;
          return (
            <path
              key={b.id}
              d={describeArc(120, 120, 104, 78, b.startHour, b.endHour)}
              fill={b.color}
              fillOpacity={isDone ? 0.92 : 0.38}
              stroke="#ffffff"
              strokeWidth="1.5"
              className={onSelectBlock ? 'cursor-pointer hover:opacity-85 transition-opacity' : ''}
              onClick={() => onSelectBlock?.(b.id)}
            />
          );
        })}
        <text x="120" y="12" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8">0</text>
        <text x="228" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8">6</text>
        <text x="120" y="236" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8">12</text>
        <text x="12" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8">18</text>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-[11px] font-medium text-slate-400">달성률</span>
        <span className="text-2xl font-extrabold text-slate-900">{pct}%</span>
      </div>
    </div>
  );
}
