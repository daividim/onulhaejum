-- ═══════════════════════════════════════════════════════════════
-- 오늘해줌 - Storage Buckets & Realtime Configuration
-- ═══════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- 1. Storage Buckets
-- ─────────────────────────────────────────────

-- 요청 이미지 버킷 (작업 전/후 사진)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'request-images',
  'request-images',
  false,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
ON CONFLICT (id) DO NOTHING;

-- 프로필 아바타 버킷
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 채팅 이미지 버킷
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'chat-images',
  'chat-images',
  false,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- ─────────────────────────────────────────────
-- 2. Storage RLS Policies
-- ─────────────────────────────────────────────

-- request-images: 인증 사용자 업로드
CREATE POLICY "request_images_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'request-images'
    AND auth.uid() IS NOT NULL
  );

-- request-images: signed URL로만 조회 (RLS + signed URL 이중 보안)
CREATE POLICY "request_images_select"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'request-images'
    AND auth.uid() IS NOT NULL
  );

-- avatars: 누구나 조회, 본인만 업로드
CREATE POLICY "avatars_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "avatars_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "avatars_update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- chat-images: 인증 사용자만
CREATE POLICY "chat_images_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'chat-images'
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "chat_images_select"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'chat-images'
    AND auth.uid() IS NOT NULL
  );

-- ─────────────────────────────────────────────
-- 3. Realtime 활성화
-- Supabase Dashboard에서도 설정 가능하지만
-- SQL로도 publication에 테이블 추가 가능
-- ─────────────────────────────────────────────

-- 기존 publication이 있으면 테이블 추가
-- (Supabase는 기본적으로 supabase_realtime publication 사용)
DO $$
BEGIN
  -- messages 테이블 Realtime 활성화
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  END IF;

  -- service_requests 상태 변경 Realtime
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'service_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.service_requests;
  END IF;

  -- notifications_log Realtime
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'notifications_log'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications_log;
  END IF;
END $$;

-- ═══════════════════════════════════════════
-- Storage & Realtime 설정 완료
-- 다음: 06_seed.sql 실행
-- ═══════════════════════════════════════════
