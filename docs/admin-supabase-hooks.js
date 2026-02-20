// ═══════════════════════════════════════════════════════════════
// 오늘해줌 Admin Dashboard - React Custom Hooks
// 파일: src/hooks/useSupabase.js
//
// 각 페이지에서 Mock 데이터 대신 이 Hook을 사용합니다.
// ═══════════════════════════════════════════════════════════════

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  auth, dashboard, requests, profiles, chat,
  reviews, settlements, notifications, categories, settings, supabase,
} from '../lib/supabase';

// ─── 인증 ───
export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const data = await auth.signIn(email, password);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await auth.signOut();
    setUser(null);
  }, []);

  return { user, loading, signIn, signOut, isAuthenticated: !!user };
}


// ─── 대시보드 KPI ───
export function useDashboardKPI() {
  const [kpi, setKpi] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await dashboard.getKPI();
      setKpi(data);
    } catch (err) {
      console.error('KPI fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { kpi, loading, refresh };
}


// ─── 요청 목록 (필터 + Realtime) ───
export function useRequests(filters = {}) {
  const [data, setData] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await requests.list(filters);
      setData(result.data || []);
      setCount(result.count || 0);
    } catch (err) {
      console.error('Requests fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetch(); }, [fetch]);

  // Realtime 구독
  useEffect(() => {
    channelRef.current = requests.subscribeToChanges((payload) => {
      if (payload.eventType === 'INSERT') {
        setData(prev => [payload.new, ...prev]);
        setCount(prev => prev + 1);
      } else if (payload.eventType === 'UPDATE') {
        setData(prev => prev.map(r => r.id === payload.new.id ? { ...r, ...payload.new } : r));
      } else if (payload.eventType === 'DELETE') {
        setData(prev => prev.filter(r => r.id !== payload.old.id));
        setCount(prev => prev - 1);
      }
    });

    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, []);

  // 상태 변경
  const updateStatus = useCallback(async (id, status) => {
    const updated = await requests.updateStatus(id, status);
    setData(prev => prev.map(r => r.id === id ? { ...r, ...updated } : r));
    return updated;
  }, []);

  // 전문가 배정
  const assignExpert = useCallback(async (requestId, expertId) => {
    const result = await requests.assignExpert(requestId, expertId);
    if (result.success) await fetch(); // 새로고침
    return result;
  }, [fetch]);

  // 결제 상태 변경
  const updatePayment = useCallback(async (id, paymentStatus) => {
    const updated = await requests.updatePaymentStatus(id, paymentStatus);
    setData(prev => prev.map(r => r.id === id ? { ...r, ...updated } : r));
    return updated;
  }, []);

  // 금액 변경
  const updatePrice = useCallback(async (id, prices) => {
    const updated = await requests.updatePrice(id, prices);
    setData(prev => prev.map(r => r.id === id ? { ...r, ...updated } : r));
    return updated;
  }, []);

  return {
    requests: data, count, loading, refresh: fetch,
    updateStatus, assignExpert, updatePayment, updatePrice,
  };
}


// ─── 요청 상세 ───
export function useRequestDetail(requestId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!requestId) return;
    setLoading(true);
    requests.getById(requestId).then(setData).finally(() => setLoading(false));
  }, [requestId]);

  return { request: data, loading };
}


// ─── 채팅 (Realtime) ───
export function useChat(requestId) {
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef(null);

  // 채팅방 + 메시지 로드
  useEffect(() => {
    if (!requestId) return;

    const init = async () => {
      setLoading(true);
      try {
        const rid = await chat.getRoomId(requestId);
        setRoomId(rid);
        if (rid) {
          const msgs = await chat.getMessages(rid);
          setMessages(msgs || []);
        }
      } catch (err) {
        console.error('Chat init error:', err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [requestId]);

  // Realtime 구독
  useEffect(() => {
    if (!roomId) return;

    channelRef.current = chat.subscribeToMessages(roomId, (newMsg) => {
      setMessages(prev => [...prev, newMsg]);
    });

    return () => {
      if (channelRef.current) chat.unsubscribe(channelRef.current);
    };
  }, [roomId]);

  const sendMessage = useCallback(async (message) => {
    if (!roomId) return;
    await chat.sendMessage(roomId, message);
    // Realtime이 새 메시지를 자동으로 추가함
  }, [roomId]);

  return { messages, loading, sendMessage, roomId };
}


// ─── 전문가 목록 ───
export function useExperts(filters = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await profiles.listExperts(filters);
      // 각 전문가의 통계 병렬 조회
      const enriched = await Promise.all(
        result.map(async (expert) => {
          const stats = await profiles.getExpertStats(expert.id);
          return { ...expert, ...stats };
        })
      );
      setData(enriched);
    } catch (err) {
      console.error('Experts fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetch(); }, [fetch]);

  const approve = useCallback(async (expertId, approved) => {
    await profiles.approveExpert(expertId, approved);
    setData(prev => prev.map(e => e.id === expertId ? { ...e, is_approved: approved } : e));
  }, []);

  return { experts: data, loading, refresh: fetch, approve };
}


// ─── 고객 목록 ───
export function useCustomers(filters = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await profiles.listCustomers(filters);
      const enriched = await Promise.all(
        result.map(async (customer) => {
          const stats = await profiles.getCustomerStats(customer.id);
          return { ...customer, ...stats };
        })
      );
      setData(enriched);
    } catch (err) {
      console.error('Customers fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { customers: data, loading, refresh: fetch };
}


// ─── 리뷰 목록 ───
export function useReviews(filters = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await reviews.list(filters);
      setData(result || []);
    } catch (err) {
      console.error('Reviews fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetch(); }, [fetch]);

  const toggleVisibility = useCallback(async (reviewId, isVisible) => {
    await reviews.toggleVisibility(reviewId, isVisible);
    setData(prev => prev.map(r => r.id === reviewId ? { ...r, is_visible: isVisible } : r));
  }, []);

  return { reviews: data, loading, refresh: fetch, toggleVisibility };
}


// ─── 정산 ───
export function useSettlements(filters = {}) {
  const [data, setData] = useState([]);
  const [kpi, setKpi] = useState({ pendingTotal: 0, pendingCount: 0, paidTotal: 0, totalFees: 0 });
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [list, kpiData] = await Promise.all([
        settlements.list(filters),
        settlements.getKPI(),
      ]);
      setData(list || []);
      setKpi(kpiData);
    } catch (err) {
      console.error('Settlements fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetch(); }, [fetch]);

  const pay = useCallback(async (id) => {
    await settlements.pay(id);
    fetch();
  }, [fetch]);

  const payBatch = useCallback(async (ids) => {
    await settlements.payBatch(ids);
    fetch();
  }, [fetch]);

  return { settlements: data, kpi, loading, refresh: fetch, pay, payBatch };
}


// ─── 알림 (Realtime) ───
export function useNotifications(filters = {}) {
  const [data, setData] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [list, count] = await Promise.all([
        notifications.list(filters),
        notifications.getUnreadCount(),
      ]);
      setData(list || []);
      setUnreadCount(count || 0);
    } catch (err) {
      console.error('Notifications fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { fetch(); }, [fetch]);

  // Realtime: 새 알림
  useEffect(() => {
    channelRef.current = notifications.subscribeToNew((newNotif) => {
      setData(prev => [newNotif, ...prev]);
      setUnreadCount(prev => prev + 1);
    });
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, []);

  const markRead = useCallback(async (ids = null) => {
    await notifications.markRead(ids);
    if (ids) {
      setData(prev => prev.map(n => ids.includes(n.id) ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - ids.length));
    } else {
      setData(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    }
  }, []);

  return { notifications: data, unreadCount, loading, refresh: fetch, markRead };
}


// ─── 통계 ───
export function useStatistics(startDate, endDate) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const result = await dashboard.getStatistics(startDate, endDate);
      setData(result);
    } catch (err) {
      console.error('Statistics fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => { fetch(); }, [fetch]);

  return { statistics: data, loading, refresh: fetch };
}


// ─── 카테고리 ───
export function useCategories() {
  const [data, setData] = useState([]);

  useEffect(() => {
    categories.list().then(setData).catch(console.error);
  }, []);

  return data;
}


// ─── 설정 ───
export function useSettings() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    settings.getAll()
      .then(all => {
        const map = {};
        (all || []).forEach(s => { map[s.key] = s.value; });
        setData(map);
      })
      .finally(() => setLoading(false));
  }, []);

  const update = useCallback(async (key, value) => {
    await settings.set(key, value);
    setData(prev => ({ ...prev, [key]: value }));
  }, []);

  return { settings: data, loading, update };
}
