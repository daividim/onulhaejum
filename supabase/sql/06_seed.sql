-- ═══════════════════════════════════════════════════════════════
-- 오늘해줌 - Seed Data (초기 데이터)
-- ※ auth.users는 Supabase Auth로 생성해야 합니다.
--   이 스크립트는 카테고리, 설정 등 마스터 데이터만 삽입합니다.
-- ═══════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- 1. 서비스 카테고리
-- ─────────────────────────────────────────────
INSERT INTO public.service_categories (id, name, description, icon, sort_order) VALUES
  ('home_repair', '집수리', '도배, 타일, 방충망, 잠금장치, 전등 교체 등', '🔧', 1),
  ('plumbing', '배관', '누수 수리, 배수 불량, 수전 교체, 보일러 점검', '🔩', 2),
  ('cleaning', '청소', '입주/이사 청소, 에어컨 청소, 정기 청소', '🧹', 3),
  ('moving', '짐정리', '이사 짐정리, 정리수납, 공간 정리', '📦', 4),
  ('car_wash', '세차', '외부세차, 실내세차, 광택, 코팅', '🚗', 5),
  ('appliance', '가전수리', '에어컨, 세탁기, 냉장고, TV 수리', '🔌', 6)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon,
  sort_order = EXCLUDED.sort_order;

-- ─────────────────────────────────────────────
-- 2. 플랫폼 설정
-- ─────────────────────────────────────────────
INSERT INTO public.platform_settings (key, value, description) VALUES
  ('fee_rate', '{"rate": 20.00}'::jsonb, '플랫폼 수수료율 (%)'),
  ('service_areas', '{"areas": ["부산시 해운대구", "부산시 수영구", "부산시 남구", "부산시 동래구", "부산시 부산진구", "부산시 사하구", "부산시 금정구", "부산시 연제구"]}'::jsonb, '서비스 가능 지역'),
  ('business_hours', '{"start": "09:00", "end": "18:00", "days": ["MON","TUE","WED","THU","FRI","SAT"]}'::jsonb, '운영 시간'),
  ('notification_settings', '{"new_request": true, "chat_message": true, "status_change": true, "review": true, "settlement": true}'::jsonb, '알림 설정'),
  ('app_version', '{"min_ios": "1.0.0", "min_android": "1.0.0", "latest": "1.0.0"}'::jsonb, '앱 최소 버전')
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  description = EXCLUDED.description,
  updated_at = now();

-- ─────────────────────────────────────────────
-- 3. 관리자 계정 생성 안내
-- ─────────────────────────────────────────────
-- ※ 관리자 계정은 아래 순서로 생성합니다:
--
-- Step 1: Supabase Auth에서 사용자 생성
--   - Dashboard > Authentication > Users > Add user
--   - Email: admin@onulhaejum.com
--   - Password: [보안 패스워드]
--   - Auto Confirm 체크
--
-- Step 2: 생성된 user의 UUID를 확인 후 profiles 업데이트
--   UPDATE public.profiles 
--   SET role = 'admin', name = 'Teddy (CEO)'
--   WHERE id = '[생성된-UUID]';
--
-- 또는 Phone OTP 방식:
--   - Supabase Auth > Phone provider 활성화
--   - 관리자 번호로 OTP 인증 후 role 변경

-- ═══════════════════════════════════════════
-- Seed 데이터 삽입 완료
-- ═══════════════════════════════════════════
