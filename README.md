# LifeOS — 올인원 자기계발 웹 서비스

가계부, 아카이브(경제 뉴스 스크랩·단어노트·Gemini AI 피드백), 루틴 & 회고(24시간 원형 계획표), 운동(집중 운동 타이머·인바디), 독서(서재·밑줄·AI 서평 피드백)를 하나로 통합한 Next.js + Supabase + Gemini API 웹 애플리케이션입니다.

## 주요 기능
- **2단 사이드바 & 가시성 중심 통합 홈**: PC 고정 사이드바 / 모바일 좌측 드로어 지원. 홈에서는 5대 영역 현황과 24시간 계획표를 한눈에 확인하고, 각 모듈 탭에서 상세 기록을 진행합니다.
- **모듈 간 자동 연동**: 운동 기록 완료 시 24시간 계획표의 `운동` 블록과 데일리 습관이 자동 갱신됩니다.
- **Gemini AI 피드백 API (`/api/ai/feedback`)**: 뉴스 인사이트 피드백(`관점·논리`, `문장 다듬기`, `심화 질문`), 모르는 단어 뜻 풀이, 독서 서평 피드백을 제공합니다.
- **매일 오전 7시(KST) 추천 경제 뉴스 Cron (`/api/cron/daily-news`)**: `vercel.json`에 `0 22 * * *` (UTC, 한국시간 07:00) 스케줄로 등록되어 있으며, 2026-12-15부터 매일 1편의 경제 뉴스를 자동 추천합니다.

## 로컬 실행 방법
```bash
# 1. 패키지 설치
npm install

# 2. 환경변수 파일 생성 후 키 입력
cp .env.example .env.local

# 3. 개발 서버 실행
npm run dev
```
> 환경변수(`.env.local`)를 입력하지 않아도 초기 데모 데이터로 모든 화면을 즉시 미리볼 수 있습니다.

## Supabase DB 구축 방법
1. [Supabase](https://supabase.com)에서 새 프로젝트를 생성합니다.
2. **SQL Editor**에서 `supabase/schema.sql` 파일 전체를 붙여넣고 **Run**을 누릅니다.
3. **Project Settings > API**에서 Project URL, `anon` key, `service_role` key를 `.env.local`에 복사합니다.

## Vercel 배포 방법
1. 이 폴더를 GitHub 저장소에 푸시합니다.
2. [Vercel](https://vercel.com)에서 저장소를 Import하고 `.env.example`의 환경변수 5개를 등록합니다.
3. 배포가 완료되면 `vercel.json`의 Cron Job이 매일 오전 7시(KST)에 자동 실행됩니다.
