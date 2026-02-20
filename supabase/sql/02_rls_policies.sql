-- ═══════════════════════════════════════════════════════════════
-- 오늘해줌 - RLS (Row Level Security) 정책
-- Security: 임부장
-- ═══════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- Helper Function: 현재 사용자 role 확인
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ═══════════════════════════════════════════
-- 1. profiles RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 본인 프로필 조회
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

-- admin: 전체 프로필 조회
CREATE POLICY "profiles_select_admin"
  ON public.profiles FOR SELECT
  USING (public.is_admin());

-- 본인 프로필 수정
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- admin: 전체 프로필 수정 (승인 처리 등)
CREATE POLICY "profiles_update_admin"
  ON public.profiles FOR UPDATE
  USING (public.is_admin());

-- 새 사용자 프로필 생성 (auth trigger에서 호출)
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- 전문가 프로필은 고객도 조회 가능 (배정된 전문가 정보)
CREATE POLICY "profiles_select_approved_experts"
  ON public.profiles FOR SELECT
  USING (role = 'expert' AND is_approved = true);

-- ═══════════════════════════════════════════
-- 2. service_categories RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;

-- 모든 인증 사용자 조회 가능
CREATE POLICY "categories_select_all"
  ON public.service_categories FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- admin만 수정
CREATE POLICY "categories_modify_admin"
  ON public.service_categories FOR ALL
  USING (public.is_admin());

-- ═══════════════════════════════════════════
-- 3. service_requests RLS (핵심)
-- ═══════════════════════════════════════════
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;

-- customer: 본인 요청만 조회
CREATE POLICY "requests_select_customer"
  ON public.service_requests FOR SELECT
  USING (customer_id = auth.uid());

-- expert: 배정된 요청만 조회
CREATE POLICY "requests_select_expert"
  ON public.service_requests FOR SELECT
  USING (expert_id = auth.uid());

-- admin: 전체 조회
CREATE POLICY "requests_select_admin"
  ON public.service_requests FOR SELECT
  USING (public.is_admin());

-- customer: 본인 요청 생성
CREATE POLICY "requests_insert_customer"
  ON public.service_requests FOR INSERT
  WITH CHECK (
    customer_id = auth.uid() 
    AND public.get_user_role() = 'customer'
  );

-- customer: 본인 요청 수정 (취소만 가능)
CREATE POLICY "requests_update_customer"
  ON public.service_requests FOR UPDATE
  USING (customer_id = auth.uid())
  WITH CHECK (customer_id = auth.uid());

-- expert: 배정된 요청 상태 변경
CREATE POLICY "requests_update_expert"
  ON public.service_requests FOR UPDATE
  USING (expert_id = auth.uid())
  WITH CHECK (expert_id = auth.uid());

-- admin: 전체 수정
CREATE POLICY "requests_update_admin"
  ON public.service_requests FOR UPDATE
  USING (public.is_admin());

-- ═══════════════════════════════════════════
-- 4. request_images RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.request_images ENABLE ROW LEVEL SECURITY;

-- 요청 관련자만 이미지 조회
CREATE POLICY "images_select_related"
  ON public.request_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = request_id
      AND (sr.customer_id = auth.uid() OR sr.expert_id = auth.uid())
    )
    OR public.is_admin()
  );

-- 요청 관련자만 이미지 업로드
CREATE POLICY "images_insert_related"
  ON public.request_images FOR INSERT
  WITH CHECK (
    uploaded_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = request_id
      AND (sr.customer_id = auth.uid() OR sr.expert_id = auth.uid())
    )
  );

-- admin도 이미지 업로드 가능
CREATE POLICY "images_insert_admin"
  ON public.request_images FOR INSERT
  WITH CHECK (public.is_admin());

-- ═══════════════════════════════════════════
-- 5. chat_rooms RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;

-- 참여자만 채팅방 조회
CREATE POLICY "chatrooms_select_participant"
  ON public.chat_rooms FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_participants cp
      WHERE cp.room_id = id AND cp.user_id = auth.uid()
    )
    OR public.is_admin()
  );

-- 시스템/admin만 채팅방 생성
CREATE POLICY "chatrooms_insert_system"
  ON public.chat_rooms FOR INSERT
  WITH CHECK (public.is_admin() OR auth.uid() IS NOT NULL);

-- ═══════════════════════════════════════════
-- 6. chat_participants RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.chat_participants ENABLE ROW LEVEL SECURITY;

-- 참여자 목록 조회 (같은 방 참여자)
CREATE POLICY "participants_select"
  ON public.chat_participants FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.chat_participants cp2
      WHERE cp2.room_id = room_id AND cp2.user_id = auth.uid()
    )
    OR public.is_admin()
  );

-- 본인 참여 정보 수정 (last_read_at)
CREATE POLICY "participants_update_own"
  ON public.chat_participants FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ═══════════════════════════════════════════
-- 7. messages RLS (Realtime 대상)
-- ═══════════════════════════════════════════
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- 채팅 참여자만 메시지 조회
CREATE POLICY "messages_select_participant"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_participants cp
      WHERE cp.room_id = room_id AND cp.user_id = auth.uid()
    )
    OR public.is_admin()
  );

-- 본인만 메시지 전송
CREATE POLICY "messages_insert_own"
  ON public.messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.chat_participants cp
      WHERE cp.room_id = room_id AND cp.user_id = auth.uid()
    )
  );

-- admin 메시지 전송
CREATE POLICY "messages_insert_admin"
  ON public.messages FOR INSERT
  WITH CHECK (public.is_admin());

-- ═══════════════════════════════════════════
-- 8. reviews RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- 모든 인증 사용자 리뷰 조회 가능
CREATE POLICY "reviews_select_all"
  ON public.reviews FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_visible = true);

-- admin: 숨김 리뷰도 조회
CREATE POLICY "reviews_select_admin"
  ON public.reviews FOR SELECT
  USING (public.is_admin());

-- customer: 본인 리뷰 작성
CREATE POLICY "reviews_insert_customer"
  ON public.reviews FOR INSERT
  WITH CHECK (
    customer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = request_id
      AND sr.customer_id = auth.uid()
      AND sr.status = 'COMPLETED'
    )
  );

-- admin: 리뷰 관리
CREATE POLICY "reviews_update_admin"
  ON public.reviews FOR UPDATE
  USING (public.is_admin());

-- ═══════════════════════════════════════════
-- 9. settlements RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.settlements ENABLE ROW LEVEL SECURITY;

-- expert: 본인 정산만 조회
CREATE POLICY "settlements_select_expert"
  ON public.settlements FOR SELECT
  USING (expert_id = auth.uid());

-- admin: 전체 조회/수정
CREATE POLICY "settlements_select_admin"
  ON public.settlements FOR SELECT
  USING (public.is_admin());

CREATE POLICY "settlements_modify_admin"
  ON public.settlements FOR ALL
  USING (public.is_admin());

-- ═══════════════════════════════════════════
-- 10. device_tokens RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.device_tokens ENABLE ROW LEVEL SECURITY;

-- 본인 토큰만 관리
CREATE POLICY "tokens_own"
  ON public.device_tokens FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- admin: 전체 조회 (푸시 발송용)
CREATE POLICY "tokens_select_admin"
  ON public.device_tokens FOR SELECT
  USING (public.is_admin());

-- ═══════════════════════════════════════════
-- 11. platform_settings RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- 인증 사용자 조회 가능
CREATE POLICY "settings_select_all"
  ON public.platform_settings FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- admin만 수정
CREATE POLICY "settings_modify_admin"
  ON public.platform_settings FOR ALL
  USING (public.is_admin());

-- ═══════════════════════════════════════════
-- 12. notifications_log RLS
-- ═══════════════════════════════════════════
ALTER TABLE public.notifications_log ENABLE ROW LEVEL SECURITY;

-- 본인 알림만 조회
CREATE POLICY "notifications_select_own"
  ON public.notifications_log FOR SELECT
  USING (user_id = auth.uid());

-- 본인 알림 읽음 처리
CREATE POLICY "notifications_update_own"
  ON public.notifications_log FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- admin: 전체 조회
CREATE POLICY "notifications_select_admin"
  ON public.notifications_log FOR SELECT
  USING (public.is_admin());

-- ═══════════════════════════════════════════
-- RLS 정책 적용 완료
-- 다음: 03_triggers.sql 실행
-- ═══════════════════════════════════════════
