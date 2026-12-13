import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // KST 기준 오늘 날짜 계산
  const nowKst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const todayStr = nowKst.toISOString().slice(0, 10);

  if (todayStr < '2026-12-15') {
    return NextResponse.json({
      skipped: true,
      message: `추천 경제 뉴스 스케줄러는 2026-12-15부터 시작됩니다. (현재 KST: ${todayStr})`,
    });
  }

  let item = {
    recommend_date: todayStr,
    title: `${todayStr} 글로벌 거시경제 및 환율·금리 핵심 브리핑`,
    source: 'LifeOS 경제 브리핑 · 07:00 KST',
    url: 'https://news.google.com/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGx6TVdZU0FtdHZHZ0pMVWlnQVAB',
    summary: '오늘 주목해야 할 주요국 통화정책, 환율 흐름 및 국내 수출 기업 실적 전망을 정리했습니다.',
    topic: '거시경제',
  };

  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `한국 투자자/직장인이 오늘(${todayStr}) 아침 7시에 읽기 좋은 경제 뉴스 학습 주제 1개를 JSON으로 생성해줘. 키: title, summary(2문장), topic(거시경제|산업/IT|금융|부동산 중 하나).`,
        config: { responseMimeType: 'application/json' },
      });
      const parsed = JSON.parse(res.text || '{}');
      if (parsed.title && parsed.summary) {
        item = { ...item, title: parsed.title, summary: parsed.summary, topic: parsed.topic || '거시경제' };
      }
    } catch {
      // Fallback item 유지
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceKey) {
    const admin = createClient(supabaseUrl, serviceKey);
    const { error } = await admin
      .from('daily_news_recommendations')
      .upsert(item, { onConflict: 'recommend_date' });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, recommended: item });
}
