-- ═══════════════════════════════════════════════════════════════
-- 오늘해줌 - Database Functions (RPC)
-- Admin Dashboard 및 앱에서 호출하는 서버사이드 함수
-- ═══════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────
-- 1. Dashboard KPI 조회
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_dashboard_kpi()
RETURNS JSONB AS $$
DECLARE
  _today DATE := CURRENT_DATE;
  _result JSONB;
BEGIN
  -- admin만 호출 가능
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT jsonb_build_object(
    'today_requests', (SELECT COUNT(*) FROM service_requests WHERE created_at::date = _today),
    'in_progress', (SELECT COUNT(*) FROM service_requests WHERE status IN ('CONSULTING', 'ASSIGNED', 'IN_PROGRESS')),
    'today_completed', (SELECT COUNT(*) FROM service_requests WHERE status = 'COMPLETED' AND completed_at::date = _today),
    'today_revenue', (SELECT COALESCE(SUM(COALESCE(final_price, estimated_price, 0)), 0) FROM service_requests WHERE status = 'COMPLETED' AND completed_at::date = _today),
    'total_requests', (SELECT COUNT(*) FROM service_requests),
    'total_customers', (SELECT COUNT(*) FROM profiles WHERE role = 'customer'),
    'total_experts', (SELECT COUNT(*) FROM profiles WHERE role = 'expert' AND is_approved = true),
    'pending_settlements', (SELECT COALESCE(SUM(payout_amount), 0) FROM settlements WHERE status = 'PENDING')
  ) INTO _result;

  RETURN _result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 2. 기간별 통계 조회
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_statistics(
  _start_date DATE DEFAULT CURRENT_DATE - INTERVAL '7 days',
  _end_date DATE DEFAULT CURRENT_DATE
)
RETURNS JSONB AS $$
DECLARE
  _result JSONB;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT jsonb_build_object(
    -- 일별 접수 수
    'daily_requests', (
      SELECT jsonb_agg(jsonb_build_object('date', d, 'count', cnt) ORDER BY d)
      FROM (
        SELECT created_at::date AS d, COUNT(*) AS cnt
        FROM service_requests
        WHERE created_at::date BETWEEN _start_date AND _end_date
        GROUP BY created_at::date
      ) t
    ),
    -- 일별 매출
    'daily_revenue', (
      SELECT jsonb_agg(jsonb_build_object('date', d, 'amount', amt) ORDER BY d)
      FROM (
        SELECT completed_at::date AS d, SUM(COALESCE(final_price, estimated_price, 0)) AS amt
        FROM service_requests
        WHERE status = 'COMPLETED' AND completed_at::date BETWEEN _start_date AND _end_date
        GROUP BY completed_at::date
      ) t
    ),
    -- 카테고리별 매출
    'category_revenue', (
      SELECT jsonb_agg(jsonb_build_object('category', category, 'amount', amt, 'count', cnt))
      FROM (
        SELECT category, SUM(COALESCE(final_price, estimated_price, 0)) AS amt, COUNT(*) AS cnt
        FROM service_requests
        WHERE status = 'COMPLETED' AND completed_at::date BETWEEN _start_date AND _end_date
        GROUP BY category
      ) t
    ),
    -- 전문가별 매출 순위
    'expert_ranking', (
      SELECT jsonb_agg(jsonb_build_object('expert_id', expert_id, 'name', p.name, 'amount', amt, 'count', cnt) ORDER BY amt DESC)
      FROM (
        SELECT expert_id, SUM(COALESCE(final_price, estimated_price, 0)) AS amt, COUNT(*) AS cnt
        FROM service_requests
        WHERE status = 'COMPLETED' AND expert_id IS NOT NULL AND completed_at::date BETWEEN _start_date AND _end_date
        GROUP BY expert_id
      ) t
      JOIN profiles p ON p.id = t.expert_id
    ),
    -- KPI
    'conversion_rate', (
      SELECT ROUND(
        COUNT(*) FILTER (WHERE status = 'COMPLETED')::numeric / NULLIF(COUNT(*), 0) * 100, 1
      )
      FROM service_requests
      WHERE created_at::date BETWEEN _start_date AND _end_date
    ),
    'avg_completion_hours', (
      SELECT ROUND(AVG(EXTRACT(EPOCH FROM (completed_at - created_at)) / 3600)::numeric, 1)
      FROM service_requests
      WHERE status = 'COMPLETED' AND completed_at::date BETWEEN _start_date AND _end_date
    )
  ) INTO _result;

  RETURN _result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 3. 전문가 배정 (admin 전용)
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.assign_expert(
  _request_id UUID,
  _expert_id UUID
)
RETURNS JSONB AS $$
DECLARE
  _request RECORD;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- 요청 존재 확인
  SELECT * INTO _request FROM service_requests WHERE id = _request_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Request not found');
  END IF;

  -- 전문가 승인 확인
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = _expert_id AND role = 'expert' AND is_approved = true) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Expert not approved');
  END IF;

  -- 배정 처리
  UPDATE service_requests
  SET 
    expert_id = _expert_id,
    status = CASE WHEN status IN ('REQUESTED', 'CONSULTING') THEN 'ASSIGNED'::request_status ELSE status END,
    updated_at = now()
  WHERE id = _request_id;

  RETURN jsonb_build_object('success', true, 'request_id', _request_id, 'expert_id', _expert_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 4. 정산 일괄 지급 처리
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.process_settlement_batch(
  _settlement_ids UUID[]
)
RETURNS JSONB AS $$
DECLARE
  _count INTEGER;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE settlements
  SET status = 'PAID', paid_at = now()
  WHERE id = ANY(_settlement_ids) AND status = 'PENDING';

  GET DIAGNOSTICS _count = ROW_COUNT;

  RETURN jsonb_build_object('success', true, 'processed', _count);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 5. 전문가 승인/비승인
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.approve_expert(
  _expert_id UUID,
  _approved BOOLEAN
)
RETURNS JSONB AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE profiles
  SET is_approved = _approved, updated_at = now()
  WHERE id = _expert_id AND role = 'expert';

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Expert not found');
  END IF;

  RETURN jsonb_build_object('success', true, 'expert_id', _expert_id, 'approved', _approved);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 6. 요청 상태 변경 (전문가용)
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.update_request_status_expert(
  _request_id UUID,
  _new_status TEXT
)
RETURNS JSONB AS $$
DECLARE
  _request RECORD;
  _valid_transitions JSONB := '{
    "ASSIGNED": ["IN_PROGRESS"],
    "IN_PROGRESS": ["COMPLETED"]
  }'::JSONB;
  _allowed TEXT[];
BEGIN
  SELECT * INTO _request FROM service_requests WHERE id = _request_id AND expert_id = auth.uid();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Request not found or not assigned to you');
  END IF;

  -- 전문가가 변경 가능한 상태 체크
  SELECT ARRAY(SELECT jsonb_array_elements_text(_valid_transitions->_request.status::TEXT)) INTO _allowed;
  
  IF _new_status != ALL(_allowed) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid status transition');
  END IF;

  UPDATE service_requests
  SET status = _new_status::request_status
  WHERE id = _request_id;

  RETURN jsonb_build_object('success', true, 'request_id', _request_id, 'new_status', _new_status);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 7. 고객 요청 접수
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.create_service_request(
  _category TEXT,
  _description TEXT,
  _address TEXT,
  _address_detail TEXT DEFAULT NULL,
  _scheduled_date DATE DEFAULT NULL,
  _title TEXT DEFAULT NULL,
  _latitude DECIMAL DEFAULT NULL,
  _longitude DECIMAL DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  _request_id UUID;
BEGIN
  IF public.get_user_role() != 'customer' THEN
    RAISE EXCEPTION 'Only customers can create requests';
  END IF;

  INSERT INTO service_requests (
    customer_id, category, title, description, address, address_detail,
    scheduled_date, latitude, longitude
  ) VALUES (
    auth.uid(), _category, _title, _description, _address, _address_detail,
    _scheduled_date, _latitude, _longitude
  )
  RETURNING id INTO _request_id;

  RETURN jsonb_build_object('success', true, 'request_id', _request_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 8. 알림 읽음 처리
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.mark_notifications_read(
  _notification_ids UUID[] DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  _count INTEGER;
BEGIN
  IF _notification_ids IS NULL THEN
    -- 전체 읽음 처리
    UPDATE notifications_log SET is_read = true
    WHERE user_id = auth.uid() AND is_read = false;
  ELSE
    -- 선택 읽음 처리
    UPDATE notifications_log SET is_read = true
    WHERE id = ANY(_notification_ids) AND user_id = auth.uid();
  END IF;

  GET DIAGNOSTICS _count = ROW_COUNT;
  RETURN jsonb_build_object('success', true, 'updated', _count);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 9. 미읽은 알림 수 조회
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_unread_count()
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER FROM notifications_log
  WHERE user_id = auth.uid() AND is_read = false;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ═══════════════════════════════════════════
-- 함수 생성 완료
-- 다음: 05_storage.sql 실행
-- ═══════════════════════════════════════════
