import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { LifeOSProvider } from '@/components/LifeOSContext';
import { Sidebar } from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'LifeOS — 올인원 자기계발 OS',
  description: '가계부, 경제 뉴스 아카이브, 24시간 계획표, 집중 운동, 독서를 하나로 통합한 개인 OS',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <LifeOSProvider>
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
          <main className="lg:pl-64 min-h-screen">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">{children}</div>
          </main>
        </LifeOSProvider>
      </body>
    </html>
  );
}
