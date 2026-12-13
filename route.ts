import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mode, title, content, opinion, word } = body as {
      mode: 'news' | 'vocab' | 'book';
      title?: string;
      content?: string;
      opinion?: string;
      word?: string;
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // 환경변수 미설정 시 데모 응답 반환
      if (mode === 'vocab') {
        return NextResponse.json({
          meaning: `'${word}'에 대한 경제/시사 핵심 뜻풀이입니다. (.env.local에 GEMINI_API_KEY를 설정하면 실시간 AI 풀이가 활성화됩니다.)`,
        });
      }
      return NextResponse.json({
        logic: '핵심 원인과 시장 영향을 잘 짚었습니다. 반대 시나리오(금리 인하 지연 시 리스크)도 한 줄 덧붙이면 논리가 더 탄탄해집니다.',
        polished: opinion
          ? `${opinion.trim()} 특히 단기 변동성보다 구조적 수요 흐름을 구분해 추적하는 관점이 유효합니다.`
          : '핵심 지표의 추세와 기업 실적 전이 경로를 구분해 정리해 보세요.',
        questions: [
          '이 이슈가 6개월 뒤 내 투자 포트폴리오나 소비 계획에 미칠 직접 영향은 무엇인가요?',
          '반대 의견(리스크 요인) 중 가장 경계해야 할 변수는 무엇인가요?',
        ],
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    if (mode === 'vocab') {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `한국어 경제/독서 학습자를 위해 다음 용어의 핵심 뜻을 2문장 이내로 명확히 설명해줘. 용어: ${word}. 문맥: ${content || ''}`,
      });
      return NextResponse.json({ meaning: response.text?.trim() || '설명을 생성하지 못했습니다.' });
    }

    const prompt =
      mode === 'book'
        ? `다음 도서('${title}')에 대한 사용자의 서평을 분석해 JSON으로만 답해줘. 키: logic(관점·논리 피드백 2문장), polished(더 매끄럽게 다듬은 서평), questions(심화 질문 2개 배열).
서평: ${opinion}`
        : `다음 경제 뉴스('${title}')와 사용자의 의견을 분석해 JSON으로만 답해줘. 키: logic(관점·논리 피드백 2문장), polished(더 명확하게 다듬은 문장), questions(심화 질문 2개 배열).
기사 요약: ${content || ''}
내 의견: ${opinion || ''}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '{}');
    return NextResponse.json(parsed);
  } catch (error) {
    return NextResponse.json(
      { error: 'AI 피드백 생성 중 오류가 발생했습니다.', detail: String(error) },
      { status: 500 }
    );
  }
}
