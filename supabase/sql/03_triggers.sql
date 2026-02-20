-- ═══════════════════════════════════════════════════════════════
-- 오늘해줌 - Database Triggers
-- 자동화 로직: 상태 변경, 채팅방 생성, 평점 업데이트 등
-- ═══════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- 1. Auto-create profile on signup
-- auth.users에 새 사용자 생성 시 profiles 자동 생성
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, name, phone, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer'),
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.phone, NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.email, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─────────────────────────────────────────────
-- 2. Auto-create chat room on new request
-- 새 요청 접수 시 채팅방 자동 생성 + 고객/관리자 참여
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_request()
RETURNS TRIGGER AS $$
DECLARE
  _room_id UUID;
  _admin RECORD;
BEGIN
  -- 1. 채팅방 생성
  INSERT INTO public.chat_rooms (request_id)
  VALUES (NEW.id)
  RETURNING id INTO _room_id;

  -- 2. 고객을 참여자로 추가
  INSERT INTO public.chat_participants (room_id, user_id)
  VALUES (_room_id, NEW.customer_id);

  -- 3. 모든 admin을 참여자로 추가
  FOR _admin IN SELECT id FROM public.profiles WHERE role = 'admin' AND is_active = true
  LOOP
    INSERT INTO public.chat_participants (room_id, user_id)
    VALUES (_room_id, _admin.id)
    ON CONFLICT (room_id, user_id) DO NOTHING;
  END LOOP;

  -- 4. 시스템 메시지 추가
  INSERT INTO public.messages (room_id, sender_id, message, type)
  VALUES (_room_id, NULL, '새 요청이 접수되었습니다. 관리자가 곧 확인합니다.', 'SYSTEM');

  -- 5. 알림 로그 생성 (admin들에게)
  INSERT INTO public.notifications_log (user_id, type, title, body, data)
  SELECT 
    p.id,
    'new_request',
    '새 요청 접수',
    COALESCE(NEW.title, NEW.description),
    jsonb_build_object('request_id', NEW.id, 'category', NEW.category, 'customer_id', NEW.customer_id)
  FROM public.profiles p
  WHERE p.role = 'admin' AND p.is_active = true;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_request_created
  AFTER INSERT ON public.service_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_request();

-- ─────────────────────────────────────────────
-- 3. Expert assignment trigger
-- 전문가 배정 시 채팅방에 전문가 추가 + 알림
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_expert_assigned()
RETURNS TRIGGER AS $$
DECLARE
  _room_id UUID;
  _expert_name TEXT;
BEGIN
  -- expert_id가 새로 배정된 경우만
  IF OLD.expert_id IS NULL AND NEW.expert_id IS NOT NULL THEN
    
    -- 전문가 이름 조회
    SELECT name INTO _expert_name FROM public.profiles WHERE id = NEW.expert_id;
    
    -- 채팅방 ID 조회
    SELECT id INTO _room_id FROM public.chat_rooms WHERE request_id = NEW.id;
    
    IF _room_id IS NOT NULL THEN
      -- 전문가를 채팅 참여자로 추가
      INSERT INTO public.chat_participants (room_id, user_id)
      VALUES (_room_id, NEW.expert_id)
      ON CONFLICT (room_id, user_id) DO NOTHING;
      
      -- 시스템 메시지
      INSERT INTO public.messages (room_id, sender_id, message, type)
      VALUES (_room_id, NULL, _expert_name || ' 전문가가 배정되었습니다.', 'SYSTEM');
    END IF;

    -- 전문가에게 알림
    INSERT INTO public.notifications_log (user_id, type, title, body, data)
    VALUES (
      NEW.expert_id,
      'expert_assigned',
      '새 작업이 배정되었습니다',
      NEW.description,
      jsonb_build_object('request_id', NEW.id, 'category', NEW.category)
    );
    
  -- expert_id가 변경된 경우 (재배정)
  ELSIF OLD.expert_id IS NOT NULL AND NEW.expert_id IS NOT NULL AND OLD.expert_id != NEW.expert_id THEN
    
    SELECT name INTO _expert_name FROM public.profiles WHERE id = NEW.expert_id;
    SELECT id INTO _room_id FROM public.chat_rooms WHERE request_id = NEW.id;
    
    IF _room_id IS NOT NULL THEN
      -- 새 전문가 채팅 참여
      INSERT INTO public.chat_participants (room_id, user_id)
      VALUES (_room_id, NEW.expert_id)
      ON CONFLICT (room_id, user_id) DO NOTHING;
      
      INSERT INTO public.messages (room_id, sender_id, message, type)
      VALUES (_room_id, NULL, '전문가가 ' || _expert_name || '(으)로 변경되었습니다.', 'SYSTEM');
    END IF;

    -- 새 전문가에게 알림
    INSERT INTO public.notifications_log (user_id, type, title, body, data)
    VALUES (
      NEW.expert_id,
      'expert_assigned',
      '새 작업이 배정되었습니다',
      NEW.description,
      jsonb_build_object('request_id', NEW.id, 'category', NEW.category)
    );
    
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_expert_assigned
  AFTER UPDATE OF expert_id ON public.service_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_expert_assigned();

-- ─────────────────────────────────────────────
-- 4. Status change trigger
-- 상태 변경 시 고객에게 알림 + 타임스탬프 업데이트
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_status_change()
RETURNS TRIGGER AS $$
DECLARE
  _room_id UUID;
  _status_label TEXT;
  _status_labels JSONB := '{
    "REQUESTED": "접수대기",
    "CONSULTING": "상담중",
    "ASSIGNED": "배정완료",
    "IN_PROGRESS": "진행중",
    "COMPLETED": "완료",
    "CANCELLED": "취소"
  }'::JSONB;
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    
    -- updated_at 갱신
    NEW.updated_at := now();
    
    -- 완료/취소 시 타임스탬프
    IF NEW.status = 'COMPLETED' THEN
      NEW.completed_at := now();
    ELSIF NEW.status = 'CANCELLED' THEN
      NEW.cancelled_at := now();
    END IF;

    -- 상태 라벨
    _status_label := _status_labels->>NEW.status::TEXT;
    
    -- 채팅방에 시스템 메시지
    SELECT id INTO _room_id FROM public.chat_rooms WHERE request_id = NEW.id;
    IF _room_id IS NOT NULL THEN
      INSERT INTO public.messages (room_id, sender_id, message, type)
      VALUES (_room_id, NULL, '요청 상태가 [' || _status_label || '](으)로 변경되었습니다.', 'SYSTEM');
    END IF;

    -- 고객에게 알림
    INSERT INTO public.notifications_log (user_id, type, title, body, data)
    VALUES (
      NEW.customer_id,
      'status_change',
      '요청 상태 변경',
      '요청이 ' || _status_label || ' 상태로 변경되었습니다.',
      jsonb_build_object('request_id', NEW.id, 'old_status', OLD.status, 'new_status', NEW.status)
    );

    -- 전문가에게도 알림 (배정된 경우)
    IF NEW.expert_id IS NOT NULL THEN
      INSERT INTO public.notifications_log (user_id, type, title, body, data)
      VALUES (
        NEW.expert_id,
        'status_change',
        '요청 상태 변경',
        '요청이 ' || _status_label || ' 상태로 변경되었습니다.',
        jsonb_build_object('request_id', NEW.id, 'old_status', OLD.status, 'new_status', NEW.status)
      );
    END IF;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_status_change
  BEFORE UPDATE OF status ON public.service_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_status_change();

-- ─────────────────────────────────────────────
-- 5. Message notification trigger
-- 새 메시지 도착 시 다른 참여자들에게 알림 생성
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_message()
RETURNS TRIGGER AS $$
BEGIN
  -- SYSTEM 메시지는 별도 알림 불필요
  IF NEW.type = 'SYSTEM' THEN
    RETURN NEW;
  END IF;

  -- 같은 채팅방의 다른 참여자들에게 알림
  INSERT INTO public.notifications_log (user_id, type, title, body, data)
  SELECT 
    cp.user_id,
    'new_message',
    '새 메시지',
    LEFT(NEW.message, 100),
    jsonb_build_object('room_id', NEW.room_id, 'message_id', NEW.id, 'sender_id', NEW.sender_id)
  FROM public.chat_participants cp
  WHERE cp.room_id = NEW.room_id 
    AND cp.user_id != NEW.sender_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_message_created
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_message();

-- ─────────────────────────────────────────────
-- 6. Review trigger → 전문가 평점 자동 업데이트
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_review()
RETURNS TRIGGER AS $$
BEGIN
  -- 전문가 평균 평점 업데이트
  UPDATE public.profiles
  SET 
    rating_avg = (
      SELECT ROUND(AVG(rating)::numeric, 1)
      FROM public.reviews 
      WHERE expert_id = NEW.expert_id AND is_visible = true
    ),
    rating_count = (
      SELECT COUNT(*)
      FROM public.reviews 
      WHERE expert_id = NEW.expert_id AND is_visible = true
    ),
    updated_at = now()
  WHERE id = NEW.expert_id;

  -- 전문가에게 리뷰 알림
  INSERT INTO public.notifications_log (user_id, type, title, body, data)
  VALUES (
    NEW.expert_id,
    'new_review',
    '새 리뷰가 작성되었습니다',
    '★' || NEW.rating || ' - ' || COALESCE(LEFT(NEW.comment, 50), ''),
    jsonb_build_object('review_id', NEW.id, 'request_id', NEW.request_id, 'rating', NEW.rating)
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_review_created
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_review();

-- ─────────────────────────────────────────────
-- 7. Settlement auto-create on completion
-- 작업 완료 시 정산 레코드 자동 생성
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_request_completed()
RETURNS TRIGGER AS $$
DECLARE
  _fee_rate DECIMAL(4,2);
  _price INTEGER;
  _fee INTEGER;
BEGIN
  IF NEW.status = 'COMPLETED' AND OLD.status != 'COMPLETED' AND NEW.expert_id IS NOT NULL THEN
    
    -- 수수료율 조회 (기본 20%)
    SELECT COALESCE((value->>'rate')::DECIMAL, 20.00) INTO _fee_rate
    FROM public.platform_settings
    WHERE key = 'fee_rate';
    
    IF _fee_rate IS NULL THEN
      _fee_rate := 20.00;
    END IF;

    -- 최종 금액 (final_price 우선, 없으면 estimated_price)
    _price := COALESCE(NEW.final_price, NEW.estimated_price, 0);
    
    IF _price > 0 THEN
      _fee := ROUND(_price * _fee_rate / 100);
      
      INSERT INTO public.settlements (
        expert_id, request_id, total_amount, platform_fee, payout_amount, fee_rate
      ) VALUES (
        NEW.expert_id, NEW.id, _price, _fee, _price - _fee, _fee_rate
      )
      ON CONFLICT (request_id) DO NOTHING;
    END IF;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_request_completed
  AFTER UPDATE OF status ON public.service_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_request_completed();

-- ─────────────────────────────────────────────
-- 8. Updated_at auto-update (범용)
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE OR REPLACE TRIGGER update_device_tokens_updated_at
  BEFORE UPDATE ON public.device_tokens
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE OR REPLACE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON public.platform_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ═══════════════════════════════════════════
-- 트리거 생성 완료
-- 다음: 04_functions.sql 실행
-- ═══════════════════════════════════════════
