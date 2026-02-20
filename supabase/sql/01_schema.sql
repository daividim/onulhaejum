-- ═══════════════════════════════════════════════════════════════
-- 오늘해줌 (OnulHaejum) - Supabase Database Schema
-- Version: MVP v1.0
-- Backend: 뽀송사원 | Security: 임부장 | QA: 임대리
-- 
-- 실행 순서:
--   1. 01_schema.sql       (이 파일 - 테이블 생성)
--   2. 02_rls_policies.sql (RLS 정책)
--   3. 03_triggers.sql     (DB 트리거)
--   4. 04_functions.sql    (DB 함수)
--   5. 05_storage.sql      (Storage 버킷)
--   6. 06_seed.sql         (초기 데이터)
--
-- Supabase SQL Editor에서 순서대로 실행하세요.
-- ═══════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- 0. Extensions
-- ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────
-- 1. profiles (사용자 확장 테이블)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('customer', 'expert', 'admin')),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  avatar_url TEXT,
  -- Expert 전용 필드
  is_approved BOOLEAN DEFAULT false,
  rating_avg DECIMAL(2,1) DEFAULT 0.0,
  rating_count INTEGER DEFAULT 0,
  specialties TEXT[] DEFAULT '{}',
  bio TEXT,
  bank_name TEXT,
  bank_account TEXT,
  -- 공통
  address TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE public.profiles IS '사용자 프로필 확장 테이블 (auth.users 참조)';
COMMENT ON COLUMN public.profiles.role IS 'customer: 고객, expert: 전문가, admin: 관리자';
COMMENT ON COLUMN public.profiles.is_approved IS 'expert 전용: 관리자 승인 여부';
COMMENT ON COLUMN public.profiles.specialties IS 'expert 전용: 전문 분야 배열';

-- ─────────────────────────────────────────────
-- 2. service_categories (서비스 카테고리)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.service_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

COMMENT ON TABLE public.service_categories IS '서비스 카테고리 마스터 테이블';

-- ─────────────────────────────────────────────
-- 3. service_requests (서비스 요청)
-- ─────────────────────────────────────────────
CREATE TYPE public.request_status AS ENUM (
  'REQUESTED',
  'CONSULTING',
  'ASSIGNED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED'
);

CREATE TYPE public.payment_status AS ENUM (
  'UNPAID',
  'PAID',
  'REFUNDED'
);

CREATE TABLE IF NOT EXISTS public.service_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- 관계
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  expert_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  category TEXT NOT NULL REFERENCES public.service_categories(id),
  -- 요청 내용
  title TEXT,
  description TEXT NOT NULL,
  address TEXT NOT NULL,
  address_detail TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  scheduled_date DATE,
  scheduled_time_start TIME,
  scheduled_time_end TIME,
  -- 상태
  status public.request_status DEFAULT 'REQUESTED',
  -- 금액/결제
  estimated_price INTEGER,
  final_price INTEGER,
  payment_status public.payment_status DEFAULT 'UNPAID',
  payment_method TEXT,
  paid_at TIMESTAMPTZ,
  -- 완료
  completed_at TIMESTAMPTZ,
  completion_note TEXT,
  cancelled_at TIMESTAMPTZ,
  cancel_reason TEXT,
  -- 타임스탬프
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_requests_customer ON public.service_requests(customer_id);
CREATE INDEX idx_requests_expert ON public.service_requests(expert_id);
CREATE INDEX idx_requests_status ON public.service_requests(status);
CREATE INDEX idx_requests_category ON public.service_requests(category);
CREATE INDEX idx_requests_created ON public.service_requests(created_at DESC);
CREATE INDEX idx_requests_payment ON public.service_requests(payment_status);

COMMENT ON TABLE public.service_requests IS '서비스 요청 메인 테이블';

-- ─────────────────────────────────────────────
-- 4. request_images (요청 이미지)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.request_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type TEXT DEFAULT 'before' CHECK (image_type IN ('before', 'after', 'receipt')),
  uploaded_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_request_images_request ON public.request_images(request_id);

COMMENT ON TABLE public.request_images IS '요청 관련 이미지 (전/후/영수증)';
COMMENT ON COLUMN public.request_images.image_type IS 'before: 작업 전, after: 작업 후, receipt: 영수증';

-- ─────────────────────────────────────────────
-- 5. chat_rooms (채팅방)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.chat_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX idx_chatrooms_request ON public.chat_rooms(request_id);

COMMENT ON TABLE public.chat_rooms IS '채팅방 (요청당 1개)';

-- ─────────────────────────────────────────────
-- 6. chat_participants (채팅 참여자)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.chat_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT now(),
  last_read_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(room_id, user_id)
);

CREATE INDEX idx_chat_participants_room ON public.chat_participants(room_id);
CREATE INDEX idx_chat_participants_user ON public.chat_participants(user_id);

COMMENT ON TABLE public.chat_participants IS '채팅 참여자 관리 (읽음 처리 포함)';

-- ─────────────────────────────────────────────
-- 7. messages (채팅 메시지)
-- ─────────────────────────────────────────────
CREATE TYPE public.message_type AS ENUM ('TEXT', 'IMAGE', 'SYSTEM');

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  message TEXT NOT NULL,
  type public.message_type DEFAULT 'TEXT',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_messages_room ON public.messages(room_id, created_at DESC);
CREATE INDEX idx_messages_sender ON public.messages(sender_id);

COMMENT ON TABLE public.messages IS '채팅 메시지 (Realtime 구독 대상)';
COMMENT ON COLUMN public.messages.metadata IS '추가 데이터 (이미지 URL, 시스템 메시지 타입 등)';

-- ─────────────────────────────────────────────
-- 8. reviews (리뷰)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  expert_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(request_id)
);

CREATE INDEX idx_reviews_expert ON public.reviews(expert_id);
CREATE INDEX idx_reviews_customer ON public.reviews(customer_id);

COMMENT ON TABLE public.reviews IS '고객 리뷰 (요청당 1개)';

-- ─────────────────────────────────────────────
-- 9. settlements (정산)
-- ─────────────────────────────────────────────
CREATE TYPE public.settlement_status AS ENUM ('PENDING', 'PAID');

CREATE TABLE IF NOT EXISTS public.settlements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expert_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  total_amount INTEGER NOT NULL,
  platform_fee INTEGER NOT NULL,
  payout_amount INTEGER NOT NULL,
  fee_rate DECIMAL(4,2) DEFAULT 20.00,
  status public.settlement_status DEFAULT 'PENDING',
  paid_at TIMESTAMPTZ,
  payment_reference TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(request_id)
);

CREATE INDEX idx_settlements_expert ON public.settlements(expert_id);
CREATE INDEX idx_settlements_status ON public.settlements(status);

COMMENT ON TABLE public.settlements IS '전문가 정산 관리';
COMMENT ON COLUMN public.settlements.fee_rate IS '적용된 수수료율 (%)';

-- ─────────────────────────────────────────────
-- 10. device_tokens (FCM 토큰)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.device_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  fcm_token TEXT NOT NULL,
  device_type TEXT CHECK (device_type IN ('ios', 'android', 'web')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, fcm_token)
);

CREATE INDEX idx_device_tokens_user ON public.device_tokens(user_id);

COMMENT ON TABLE public.device_tokens IS 'FCM 디바이스 토큰 관리';

-- ─────────────────────────────────────────────
-- 11. platform_settings (플랫폼 설정)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID REFERENCES public.profiles(id)
);

COMMENT ON TABLE public.platform_settings IS '플랫폼 전역 설정 (수수료율 등)';

-- ─────────────────────────────────────────────
-- 12. notifications_log (알림 이력)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notifications_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  data JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_notifications_user ON public.notifications_log(user_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON public.notifications_log(user_id, is_read) WHERE is_read = false;

COMMENT ON TABLE public.notifications_log IS '푸시 알림 발송 이력';

-- ═══════════════════════════════════════════
-- 스키마 생성 완료
-- 다음: 02_rls_policies.sql 실행
-- ═══════════════════════════════════════════
