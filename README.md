# 오늘해줌 (OnulHaejum)

생활 서비스 플랫폼 — 고객과 전문가를 연결하는 온디맨드 서비스

## 📁 프로젝트 구조

```
onulhaejum/
├── admin/                  ← 관리자 웹 대시보드 (React + Vite)
│   ├── src/
│   │   ├── components/     ← UI 컴포넌트 9개 + Charts
│   │   ├── pages/          ← 페이지 6개
│   │   ├── lib/supabase.js ← 테마 + 유틸 + Mock 데이터
│   │   └── App.jsx         ← 메인 앱 (로그인 + 라우팅)
│   ├── .env                ← Supabase 환경변수
│   └── package.json
│
├── app/                    ← Flutter 모바일 앱 (고객 + 전문가)
│   └── lib/
│       ├── config/         ← Supabase 설정, 테마
│       ├── models/         ← 데이터 모델 5개
│       ├── services/       ← Supabase 서비스 7개
│       ├── screens/        ← 고객 화면 + 전문가 화면
│       ├── utils/          ← 포맷터, 검증
│       └── main.dart       ← 앱 진입점
│
├── supabase/               ← 백엔드 (Supabase)
│   ├── sql/                ← DB 스키마 SQL 6개 (순서대로 실행)
│   │   ├── 01_schema.sql
│   │   ├── 02_rls_policies.sql
│   │   ├── 03_triggers.sql
│   │   ├── 04_functions.sql
│   │   ├── 05_storage.sql
│   │   └── 06_seed.sql
│   ├── functions/          ← Edge Functions 3개
│   │   ├── send-push-notification/
│   │   ├── handle-db-webhook/
│   │   └── get-signed-url/
│   └── README.md
│
└── docs/                   ← 문서
    ├── onulhaejum-setup-guide.docx  ← 전체 셋업 가이드
    ├── MIGRATION_GUIDE.md           ← Mock→Supabase 연동 가이드
    ├── admin-supabase-api.js        ← Admin API 서비스 레이어
    └── admin-supabase-hooks.js      ← React Custom Hooks
```

## 🚀 퀵스타트

### 1. Supabase 셋업
```bash
# Supabase Dashboard > SQL Editor에서 순서대로 실행
supabase/sql/01_schema.sql → 06_seed.sql
```

### 2. Admin 대시보드 실행
```bash
cd admin
npm install
# .env 파일에 Supabase URL/Key 입력
npm run dev
```

### 3. Flutter 앱 실행
```bash
cd app
flutter pub get
# lib/config/supabase_config.dart에 URL/Key 입력
flutter run
```

### 4. Edge Functions 배포
```bash
supabase functions deploy send-push-notification
supabase functions deploy handle-db-webhook
supabase functions deploy get-signed-url
supabase secrets set FCM_SERVER_KEY=[your-key]
```

## 🔧 기술 스택

| 영역 | 기술 |
|------|------|
| Admin Web | React 18 + Vite |
| Mobile App | Flutter (Dart) |
| Backend | Supabase (PostgreSQL + Auth + Storage + Realtime) |
| Push | Firebase Cloud Messaging |
| Edge Functions | Deno (Supabase Edge) |

## 📊 핵심 기능

- **고객**: 서비스 요청 접수 → 실시간 채팅 → 진행 상태 추적 → 리뷰 작성
- **전문가**: 작업 배정 수락 → 상태 보고 → 정산 조회
- **관리자**: 요청/전문가/고객/정산/리뷰/알림 통합 관리 + 통계 대시보드

## 📱 서비스 카테고리

🔧 집수리 | 🔩 배관 | 🧹 청소 | 📦 짐정리 | 🚗 세차 | 🔌 가전수리
