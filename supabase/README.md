# 오늘해줌 - Supabase Backend

## 📁 프로젝트 구조

```
supabase-backend/
├── sql/
│   ├── 01_schema.sql          # 테이블 생성 (12개 테이블)
│   ├── 02_rls_policies.sql    # RLS 보안 정책 (40+ policies)
│   ├── 03_triggers.sql        # DB 트리거 (8개 자동화)
│   ├── 04_functions.sql       # RPC 함수 (9개)
│   ├── 05_storage.sql         # Storage 버킷 + Realtime
│   └── 06_seed.sql            # 초기 데이터 (카테고리, 설정)
├── edge-functions/
│   ├── send-push-notification/
│   │   └── index.ts           # FCM 푸시 발송 (직접 호출)
│   ├── handle-db-webhook/
│   │   └── index.ts           # DB 이벤트 → 자동 푸시
│   └── get-signed-url/
│       └── index.ts           # Storage signed URL 생성
└── README.md
```

## 🚀 설치 순서

### 1단계: SQL 실행 (순서 필수)
Supabase Dashboard > SQL Editor에서 아래 순서로 실행:

```
01_schema.sql       → 테이블 12개 생성
02_rls_policies.sql → RLS 정책 적용
03_triggers.sql     → 자동화 트리거 등록
04_functions.sql    → RPC 함수 등록
05_storage.sql      → Storage 버킷 + Realtime 활성화
06_seed.sql         → 카테고리, 플랫폼 설정 초기값
```

### 2단계: Edge Functions 배포
```bash
# Supabase CLI 로그인
supabase login

# 프로젝트 연결
supabase link --project-ref [your-project-ref]

# Edge Functions 배포
supabase functions deploy send-push-notification
supabase functions deploy handle-db-webhook
supabase functions deploy get-signed-url

# FCM 서버키 등록
supabase secrets set FCM_SERVER_KEY=[your-fcm-server-key]
```

### 3단계: DB Webhook 설정
Dashboard > Database > Webhooks > Create:
- **Name:** push-on-notification
- **Table:** notifications_log
- **Events:** INSERT
- **URL:** `https://[project-ref].supabase.co/functions/v1/handle-db-webhook`
- **Headers:** `Authorization: Bearer [service_role_key]`

### 4단계: 관리자 계정 생성
1. Dashboard > Authentication > Add user
2. 계정 생성 후 UUID 확인
3. SQL Editor에서 실행:
```sql
UPDATE profiles SET role = 'admin', name = 'Teddy (CEO)' WHERE id = '[UUID]';
```

## 📊 테이블 구조 요약

| 테이블 | 용도 | Realtime |
|--------|------|----------|
| profiles | 사용자 프로필 | - |
| service_categories | 카테고리 마스터 | - |
| service_requests | 서비스 요청 | ✅ |
| request_images | 요청 이미지 | - |
| chat_rooms | 채팅방 | - |
| chat_participants | 채팅 참여자 | - |
| messages | 채팅 메시지 | ✅ |
| reviews | 리뷰 | - |
| settlements | 정산 | - |
| device_tokens | FCM 토큰 | - |
| platform_settings | 플랫폼 설정 | - |
| notifications_log | 알림 이력 | ✅ |

## 🔐 보안 체크리스트

- [x] 모든 테이블 RLS 활성화
- [x] admin role 함수 기반 권한 체크
- [x] Storage signed URL 방식
- [x] Edge Function 환경변수로 키 관리
- [x] 무효 FCM 토큰 자동 비활성화
- [x] ENUM 타입으로 상태값 제한
- [x] 외래키 CASCADE 설정

## 🔄 자동화 트리거 목록

| 트리거 | 이벤트 | 동작 |
|--------|--------|------|
| on_auth_user_created | auth.users INSERT | profiles 자동 생성 |
| on_request_created | service_requests INSERT | 채팅방 생성 + 관리자 알림 |
| on_expert_assigned | expert_id UPDATE | 전문가 채팅 참여 + 알림 |
| on_status_change | status UPDATE | 고객/전문가 알림 + 시스템 메시지 |
| on_message_created | messages INSERT | 참여자 알림 |
| on_review_created | reviews INSERT | 전문가 평점 업데이트 |
| on_request_completed | status → COMPLETED | 정산 레코드 자동 생성 |
| update_*_updated_at | 각 테이블 UPDATE | updated_at 자동 갱신 |
