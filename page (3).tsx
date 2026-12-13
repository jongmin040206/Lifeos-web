'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLifeOS } from '@/components/LifeOSContext';

function BudgetContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'home';
  const { accounts, transactions, addTransaction } = useLifeOS();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [subCategory, setSubCategory] = useState('외식');

  const totalAssets = accounts.reduce((s, a) => s + a.balance, 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !num) return;
    addTransaction({
      txDate: new Date().toISOString().slice(0, 10),
      budgetMonth: new Date().toISOString().slice(0, 7),
      type,
      amount: num,
      title: title.trim(),
      mainCategory: subCategory === '외식' || subCategory === '카페/간식' ? '식비' : '생활/자기계발',
      subCategory,
      accountName: accounts[0]?.name || '주거래',
    });
    setTitle('');
    setAmount('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">가계부 · {tab === 'home' ? '홈' : tab === 'ledger' ? '가계부 작성' : tab === 'monthly' ? '월간 가계부' : tab === 'categories' ? '카테고리' : '계좌/자산'}</h1>
        <p className="text-xs text-slate-500 mt-1">자산·수입·지출을 통합 관리하며, 입력 내역은 홈 대시보드에 자동 반영됩니다.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div className="text-xs text-slate-500">총 자산 (현금 + 투자)</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{totalAssets.toLocaleString('ko-KR')}원</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div className="text-xs text-slate-500">12월 수입</div>
          <div className="text-2xl font-extrabold text-blue-600 mt-1">+{totalIncome.toLocaleString('ko-KR')}원</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div className="text-xs text-slate-500">12월 기록 지출</div>
          <div className="text-2xl font-extrabold text-rose-600 mt-1">-{totalExpense.toLocaleString('ko-KR')}원</div>
        </div>
      </div>

      {tab === 'ledger' && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-5 gap-3">
          <select value={type} onChange={(e) => setType(e.target.value as 'expense' | 'income' | 'transfer')} className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
            <option value="expense">지출</option>
            <option value="income">수입</option>
            <option value="transfer">이체</option>
          </select>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="내역 (예: 점심 식사)" className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="금액(원)" className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm" />
          <button type="submit" className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl">기록 저장</button>
        </form>
      )}

      {tab === 'accounts' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {accounts.map((acc) => (
            <div key={acc.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">{acc.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{acc.ticker ? `${acc.ticker} · ${acc.quantity}주/개` : acc.accountType}</div>
              </div>
              <div className="text-lg font-extrabold text-slate-900">{acc.balance.toLocaleString('ko-KR')}원</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80">
          <h2 className="text-base font-bold text-slate-900 mb-4">최근 거래 내역</h2>
          <div className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-800">{tx.title}</div>
                  <div className="text-xs text-slate-400">{tx.txDate} · {tx.mainCategory} &gt; {tx.subCategory} · {tx.accountName}</div>
                </div>
                <div className={`text-sm font-bold ${tx.type === 'income' ? 'text-blue-600' : 'text-slate-900'}`}>
                  {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString('ko-KR')}원
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BudgetPage() {
  return <Suspense fallback={null}><BudgetContent /></Suspense>;
}
