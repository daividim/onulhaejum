// ═══════════════════════════════════════════════════════════════
// 오늘해줌 Admin Dashboard - Supabase 연동 레이어
// 파일: src/lib/supabase.js
//
// 이 파일을 Admin React 프로젝트의 src/lib/ 에 배치하세요.
// Mock 데이터 대신 이 모듈의 함수를 호출하면 실제 DB와 연동됩니다.
// ═══════════════════════════════════════════════════════════════

import { createClient } from '@supabase/supabase-js';

// ─── 클라이언트 초기화 ───
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ═══════════════════════════════════════════
// 1. Auth (인증)
// ═══════════════════════════════════════════

export const auth = {
  /** 이메일/비밀번호 로그인 */
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    // admin role 확인
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    if (profile?.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('관리자 권한이 없습니다');
    }

    return data;
  },

  /** 로그아웃 */
  async signOut() {
    await supabase.auth.signOut();
  },

  /** 현재 세션 */
  getSession() {
    return supabase.auth.getSession();
  },

  /** 인증 상태 리스너 */
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  },
};


// ═══════════════════════════════════════════
// 2. Dashboard (대시보드 KPI)
// ═══════════════════════════════════════════

export const dashboard = {
  /** KPI 한번에 조회 (RPC) */
  async getKPI() {
    const { data, error } = await supabase.rpc('get_dashboard_kpi');
    if (error) throw error;
    return data;
  },

  /** 기간별 통계 (RPC) */
  async getStatistics(startDate, endDate) {
    const { data, error } = await supabase.rpc('get_statistics', {
      _start_date: startDate,
      _end_date: endDate,
    });
    if (error) throw error;
    return data;
  },
};


// ═══════════════════════════════════════════
// 3. Requests (요청 관리)
// ═══════════════════════════════════════════

export const requests = {
  /** 요청 목록 조회 (필터 지원) */
  async list({ status, category, search, limit = 50, offset = 0 } = {}) {
    let query = supabase
      .from('service_requests')
      .select(`
        *,
        customer:profiles!customer_id(id, name, phone),
        expert:profiles!expert_id(id, name, phone, rating_avg),
        images:request_images(id, image_url, image_type)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) query = query.eq('status', status);
    if (category) query = query.eq('category', category);
    if (search) {
      // 고객명 검색은 profiles join이라 서버측 필터 한계 → client 필터 또는 RPC 사용
      // 간단히 description 검색
      query = query.ilike('description', `%${search}%`);
    }

    const { data, error, count } = await query;
    if (error) throw error;
    return { data, count };
  },

  /** 요청 상세 조회 */
  async getById(id) {
    const { data, error } = await supabase
      .from('service_requests')
      .select(`
        *,
        customer:profiles!customer_id(id, name, phone, email, address),
        expert:profiles!expert_id(id, name, phone, rating_avg, specialties),
        images:request_images(id, image_url, image_type, created_at)
      `)
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  /** 상태 변경 */
  async updateStatus(id, status) {
    const { data, error } = await supabase
      .from('service_requests')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  /** 전문가 배정 (RPC) */
  async assignExpert(requestId, expertId) {
    const { data, error } = await supabase.rpc('assign_expert', {
      _request_id: requestId,
      _expert_id: expertId,
    });
    if (error) throw error;
    return data;
  },

  /** 금액 설정 */
  async updatePrice(id, { estimatedPrice, finalPrice }) {
    const updates = {};
    if (estimatedPrice !== undefined) updates.estimated_price = estimatedPrice;
    if (finalPrice !== undefined) updates.final_price = finalPrice;

    const { data, error } = await supabase
      .from('service_requests')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  /** 결제 상태 변경 */
  async updatePaymentStatus(id, paymentStatus) {
    const updates = { payment_status: paymentStatus };
    if (paymentStatus === 'PAID') updates.paid_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('service_requests')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  /** Realtime 구독: 요청 변경 감지 */
  subscribeToChanges(callback) {
    return supabase
      .channel('admin-requests')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'service_requests',
      }, (payload) => callback(payload))
      .subscribe();
  },
};


// ═══════════════════════════════════════════
// 4. Profiles (사용자 관리)
// ═══════════════════════════════════════════

export const profiles = {
  /** 전문가 목록 */
  async listExperts({ approved, search } = {}) {
    let query = supabase
      .from('profiles')
      .select('*')
      .eq('role', 'expert')
      .order('created_at', { ascending: false });

    if (approved !== undefined) query = query.eq('is_approved', approved);
    if (search) query = query.ilike('name', `%${search}%`);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /** 고객 목록 */
  async listCustomers({ search } = {}) {
    let query = supabase
      .from('profiles')
      .select('*')
      .eq('role', 'customer')
      .order('created_at', { ascending: false });

    if (search) query = query.ilike('name', `%${search}%`);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /** 전문가 승인/비승인 (RPC) */
  async approveExpert(expertId, approved) {
    const { data, error } = await supabase.rpc('approve_expert', {
      _expert_id: expertId,
      _approved: approved,
    });
    if (error) throw error;
    return data;
  },

  /** 프로필 상세 조회 */
  async getById(id) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  /** 전문가 통계 (작업 수, 완료 수, 정산 대기) */
  async getExpertStats(expertId) {
    const [jobsRes, settleRes] = await Promise.all([
      supabase
        .from('service_requests')
        .select('id, status, final_price, estimated_price', { count: 'exact' })
        .eq('expert_id', expertId),
      supabase
        .from('settlements')
        .select('payout_amount, status')
        .eq('expert_id', expertId),
    ]);

    const jobs = jobsRes.data || [];
    const settlements = settleRes.data || [];
    const completed = jobs.filter(j => j.status === 'COMPLETED');
    const pendingSettlement = settlements
      .filter(s => s.status === 'PENDING')
      .reduce((sum, s) => sum + s.payout_amount, 0);

    return {
      totalJobs: jobs.length,
      completedJobs: completed.length,
      pendingSettlement,
    };
  },

  /** 고객 통계 (요청 수, 완료 수, 총 결제) */
  async getCustomerStats(customerId) {
    const { data: reqs } = await supabase
      .from('service_requests')
      .select('id, status, final_price, estimated_price')
      .eq('customer_id', customerId);

    const jobs = reqs || [];
    const completed = jobs.filter(j => j.status === 'COMPLETED');
    const totalSpent = completed.reduce((sum, j) => sum + (j.final_price || j.estimated_price || 0), 0);

    return {
      totalRequests: jobs.length,
      completedRequests: completed.length,
      totalSpent,
    };
  },
};


// ═══════════════════════════════════════════
// 5. Chat (채팅)
// ═══════════════════════════════════════════

export const chat = {
  /** 요청의 채팅방 ID 조회 */
  async getRoomId(requestId) {
    const { data, error } = await supabase
      .from('chat_rooms')
      .select('id')
      .eq('request_id', requestId)
      .single();
    if (error) throw error;
    return data?.id;
  },

  /** 메시지 목록 조회 */
  async getMessages(roomId, { limit = 100 } = {}) {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!sender_id(name, role)
      `)
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .limit(limit);
    if (error) throw error;
    return data;
  },

  /** 메시지 전송 (admin) */
  async sendMessage(roomId, message) {
    const userId = (await supabase.auth.getUser()).data.user?.id;
    const { data, error } = await supabase
      .from('messages')
      .insert({
        room_id: roomId,
        sender_id: userId,
        message,
        type: 'TEXT',
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  /** Realtime 구독: 새 메시지 */
  subscribeToMessages(roomId, callback) {
    return supabase
      .channel(`chat-${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${roomId}`,
      }, (payload) => callback(payload.new))
      .subscribe();
  },

  /** 구독 해제 */
  unsubscribe(channel) {
    supabase.removeChannel(channel);
  },
};


// ═══════════════════════════════════════════
// 6. Reviews (리뷰)
// ═══════════════════════════════════════════

export const reviews = {
  /** 전체 리뷰 목록 */
  async list({ expertId, rating, limit = 50 } = {}) {
    let query = supabase
      .from('reviews')
      .select(`
        *,
        customer:profiles!customer_id(name),
        expert:profiles!expert_id(name),
        request:service_requests!request_id(category, description)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (expertId) query = query.eq('expert_id', expertId);
    if (rating) query = query.eq('rating', rating);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /** 리뷰 숨김/표시 토글 */
  async toggleVisibility(reviewId, isVisible) {
    const { data, error } = await supabase
      .from('reviews')
      .update({ is_visible: isVisible })
      .eq('id', reviewId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};


// ═══════════════════════════════════════════
// 7. Settlements (정산)
// ═══════════════════════════════════════════

export const settlements = {
  /** 정산 목록 */
  async list({ status, expertId, limit = 50 } = {}) {
    let query = supabase
      .from('settlements')
      .select(`
        *,
        expert:profiles!expert_id(name, bank_name, bank_account),
        request:service_requests!request_id(category, description)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (status) query = query.eq('status', status);
    if (expertId) query = query.eq('expert_id', expertId);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /** 단건 지급 처리 */
  async pay(settlementId) {
    const { data, error } = await supabase
      .from('settlements')
      .update({ status: 'PAID', paid_at: new Date().toISOString() })
      .eq('id', settlementId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  /** 일괄 지급 (RPC) */
  async payBatch(settlementIds) {
    const { data, error } = await supabase.rpc('process_settlement_batch', {
      _settlement_ids: settlementIds,
    });
    if (error) throw error;
    return data;
  },

  /** KPI 조회 */
  async getKPI() {
    const { data, error } = await supabase
      .from('settlements')
      .select('payout_amount, platform_fee, status');
    if (error) throw error;

    const pending = data.filter(s => s.status === 'PENDING');
    const paid = data.filter(s => s.status === 'PAID');

    return {
      pendingTotal: pending.reduce((s, r) => s + r.payout_amount, 0),
      pendingCount: pending.length,
      paidTotal: paid.reduce((s, r) => s + r.payout_amount, 0),
      totalFees: data.reduce((s, r) => s + r.platform_fee, 0),
    };
  },
};


// ═══════════════════════════════════════════
// 8. Notifications (알림)
// ═══════════════════════════════════════════

export const notifications = {
  /** 알림 목록 조회 */
  async list({ type, limit = 50 } = {}) {
    let query = supabase
      .from('notifications_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (type) query = query.eq('type', type);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /** 읽지 않은 알림 수 */
  async getUnreadCount() {
    const { data, error } = await supabase.rpc('get_unread_count');
    if (error) throw error;
    return data;
  },

  /** 읽음 처리 (RPC) */
  async markRead(notificationIds = null) {
    const { data, error } = await supabase.rpc('mark_notifications_read', {
      _notification_ids: notificationIds,
    });
    if (error) throw error;
    return data;
  },

  /** Realtime 구독: 새 알림 */
  subscribeToNew(callback) {
    return supabase
      .channel('admin-notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications_log',
      }, (payload) => callback(payload.new))
      .subscribe();
  },
};


// ═══════════════════════════════════════════
// 9. Categories (카테고리)
// ═══════════════════════════════════════════

export const categories = {
  async list() {
    const { data, error } = await supabase
      .from('service_categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');
    if (error) throw error;
    return data;
  },
};


// ═══════════════════════════════════════════
// 10. Settings (플랫폼 설정)
// ═══════════════════════════════════════════

export const settings = {
  async get(key) {
    const { data, error } = await supabase
      .from('platform_settings')
      .select('value')
      .eq('key', key)
      .single();
    if (error) throw error;
    return data?.value;
  },

  async set(key, value) {
    const userId = (await supabase.auth.getUser()).data.user?.id;
    const { data, error } = await supabase
      .from('platform_settings')
      .upsert({ key, value, updated_by: userId })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getAll() {
    const { data, error } = await supabase
      .from('platform_settings')
      .select('*');
    if (error) throw error;
    return data;
  },
};
