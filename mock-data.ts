import type {
  BudgetAccount,
  BudgetTransaction,
  NewsScrap,
  VocabItem,
  ScheduleBlock,
  WorkoutExercise,
  BookItem,
} from './types';

export const INITIAL_ACCOUNTS: BudgetAccount[] = [
  { id: 'acc-1', name: '토스뱅크 주거래', accountType: 'checking', balance: 4820000, isPrimary: true },
  { id: 'acc-2', name: '카카오뱅크 비상금', accountType: 'savings', balance: 8500000 },
  { id: 'acc-3', name: '미국 ETF (SCHD)', accountType: 'stock', balance: 6420000, ticker: 'SCHD', quantity: 55, avgPrice: 112000, currentPrice: 116727 },
  { id: 'acc-4', name: '비트코인 (업비트)', accountType: 'crypto', balance: 2350000, ticker: 'BTC', quantity: 0.018, avgPrice: 118000000, currentPrice: 130555555 },
];

export const INITIAL_TRANSACTIONS: BudgetTransaction[] = [
  { id: 'tx-1', txDate: '2026-12-12', budgetMonth: '2026-12', type: 'expense', amount: 13500, title: '점심 닭가슴살 포케', mainCategory: '식비', subCategory: '외식', accountName: '토스뱅크 주거래' },
  { id: 'tx-2', txDate: '2026-12-12', budgetMonth: '2026-12', type: 'expense', amount: 5000, title: '아메리카노', mainCategory: '식비', subCategory: '카페/간식', accountName: '토스뱅크 주거래' },
  { id: 'tx-3', txDate: '2026-12-10', budgetMonth: '2026-12', type: 'expense', amount: 18900, title: '돈의 심리학 도서 구매', mainCategory: '자기계발', subCategory: '도서', accountName: '토스뱅크 주거래' },
  { id: 'tx-4', txDate: '2026-12-05', budgetMonth: '2026-12', type: 'income', amount: 3650000, title: '12월 급여', mainCategory: '근로소득', subCategory: '월급', accountName: '토스뱅크 주거래' },
];

export const INITIAL_RECOMMENDED_NEWS = {
  date: '2026-12-12',
  title: '미 연준, 12월 점도표 앞두고 금리 동결 신중론 부각',
  source: '한국경제 · 07:00 KST',
  summary: '근원 물가 둔화 속도가 예상보다 완만해지면서 시장의 조기 금리 인하 기대가 조정되고 있습니다.',
  topic: '거시경제',
};

export const INITIAL_SCRAPS: NewsScrap[] = [
  {
    id: 'sc-1',
    title: '반도체 수출 13개월 연속 증가, HBM 비중 확대',
    source: '매일경제',
    url: 'https://example.com/news/1',
    bodyText: '국내 반도체 수출이 AI 서버용 고대역폭메모리(HBM) 수요 급증에 힘입어 13개월 연속 플러스 흐름을 이어갔다.',
    myOpinion: 'AI 인프라 투자가 단기 테마가 아니라 실적 기반 사이클로 이어지고 있어 관련 밸류체인 추적 필요.',
    tags: ['산업/IT', '반도체'],
    scrapedDate: '2026-12-11',
  },
];

export const INITIAL_VOCAB: VocabItem[] = [
  { id: 'v-1', word: '점도표 (Dot Plot)', meaning: '연준 위원들이 향후 기준금리 전망치를 점으로 표시한 도표', status: 'learning', sourceTitle: '미 연준 금리 동결 신중론' },
  { id: 'v-2', word: 'HBM (고대역폭메모리)', meaning: '여러 개의 D램을 수직으로 적층해 데이터 처리 속도를 높인 AI용 메모리', status: 'memorized', sourceTitle: '반도체 수출 13개월 연속 증가' },
];

export const INITIAL_SCHEDULE: ScheduleBlock[] = [
  { id: 'blk-1', title: '수면 & 기상', startHour: 0, endHour: 7, color: '#cbd5e1', done: true, subtasks: [] },
  {
    id: 'blk-2', title: '오전 루틴 & 뉴스', startHour: 7, endHour: 9, color: '#f59e0b', done: false, linkedModule: 'archive',
    subtasks: [
      { id: 's-1', title: '스트레칭 & 물 한 잔', done: true },
      { id: 's-2', title: '07:00 추천 경제 뉴스 스크랩', done: false },
    ],
  },
  {
    id: 'blk-3', title: '오전 집중 업무', startHour: 9, endHour: 13, color: '#2563eb', done: false,
    subtasks: [
      { id: 's-3', title: '주간 핵심 과제 1차 마감', done: true },
      { id: 's-4', title: '기획안 리뷰 반영', done: false },
    ],
  },
  { id: 'blk-4', title: '점심 식사 & 휴식', startHour: 13, endHour: 14, color: '#94a3b8', done: true, subtasks: [] },
  {
    id: 'blk-5', title: '오후 프로젝트', startHour: 14, endHour: 18, color: '#3b82f6', done: false,
    subtasks: [
      { id: 's-5', title: '데이터 분석 정리', done: true },
      { id: 's-6', title: '다음 주 일정 점검', done: false },
    ],
  },
  {
    id: 'blk-6', title: '운동 (등 · 이두)', startHour: 18, endHour: 20, color: '#10b981', done: false, linkedModule: 'workout',
    subtasks: [
      { id: 's-7', title: '풀업 (어시스트)', done: true },
      { id: 's-8', title: '랫 풀 다운', done: true },
      { id: 's-9', title: '시티드 로우', done: false },
    ],
  },
  {
    id: 'blk-7', title: '저녁 독서 & 회고', startHour: 20, endHour: 23, color: '#8b5cf6', done: false, linkedModule: 'reading',
    subtasks: [
      { id: 's-10', title: '오늘의 독서 20p 달성', done: false },
      { id: 's-11', title: '1일 1회고 작성', done: false },
    ],
  },
  { id: 'blk-8', title: '취침 준비', startHour: 23, endHour: 24, color: '#cbd5e1', done: false, subtasks: [] },
];

export const INITIAL_WORKOUTS: WorkoutExercise[] = [
  { id: 'w-1', name: '풀업 (어시스트)', weight: 20, reps: 10, sets: 3, restSec: 60, done: true },
  { id: 'w-2', name: '랫 풀 다운', weight: 50, reps: 12, sets: 3, restSec: 60, done: true },
  { id: 'w-3', name: '시티드 로우', weight: 45, reps: 12, sets: 3, restSec: 60, done: false },
];

export const INITIAL_BOOKS: BookItem[] = [
  { id: 'b-1', title: '돈의 심리학', author: '모건 하우절', category: '경제/투자', status: 'reading', currentPage: 248, totalPages: 396 },
  { id: 'b-2', title: '아주 작은 습관의 힘', author: '제임스 클리어', category: '자기계발', status: 'reading', currentPage: 145, totalPages: 360 },
  { id: 'b-3', title: '트렌드 코리아 2026', author: '김난도 외', category: '경제/투자', status: 'completed', currentPage: 412, totalPages: 412 },
];
