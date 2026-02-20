# Admin Dashboard ↔ Supabase 연동 가이드

## 📁 파일 배치

```
src/
├── lib/
│   └── supabase.js          ← API 서비스 레이어 (이 파일)
├── hooks/
│   └── useSupabase.js       ← React Custom Hooks (이 파일)
├── pages/
│   ├── Dashboard.jsx         ← 기존 파일 수정
│   ├── Requests.jsx
│   └── ...
└── App.jsx
```

## 🔄 페이지별 교체 가이드

### 1. App.jsx (인증)

```jsx
// Before (Mock)
const [isLoggedIn, setIsLoggedIn] = useState(false);

// After (Supabase)
import { useAuth } from './hooks/useSupabase';

const { user, loading, signIn, signOut, isAuthenticated } = useAuth();

// 로그인 처리
const handleLogin = async () => {
  try {
    await signIn(email, password);
  } catch (err) {
    setError(err.message); // "관리자 권한이 없습니다" 등
  }
};
```

### 2. Dashboard (대시보드)

```jsx
// Before (Mock)
const todayReqs = requests.filter(r => ...);
const inProg = requests.filter(r => ...);

// After (Supabase)
import { useDashboardKPI, useRequests } from './hooks/useSupabase';

const { kpi, loading: kpiLoading } = useDashboardKPI();
const { requests, loading: reqLoading } = useRequests({ limit: 10 });

// KPI 카드에 직접 바인딩
<KPICard label="오늘 접수" value={kpi?.today_requests ?? 0} />
<KPICard label="진행 중" value={kpi?.in_progress ?? 0} />
<KPICard label="오늘 완료" value={kpi?.today_completed ?? 0} />
<KPICard label="오늘 매출" value={formatMoney(kpi?.today_revenue ?? 0)} />
```

### 3. 요청 관리

```jsx
// Before (Mock)
const [requests, setRequests] = useState(generateRequests());
const handleUpdateRequest = (updated) => { ... };

// After (Supabase)
import { useRequests } from './hooks/useSupabase';

const {
  requests,
  count,
  loading,
  updateStatus,
  assignExpert,
  updatePayment,
  updatePrice,
} = useRequests({ status: statusFilter, category: categoryFilter });

// 상태 변경
await updateStatus(requestId, 'IN_PROGRESS');

// 전문가 배정
await assignExpert(requestId, expertId);

// 결제 확인
await updatePayment(requestId, 'PAID');
```

### 4. 채팅 (Realtime)

```jsx
// Before (Mock)
const [messages, setMessages] = useState(generateMessages(requestId));

// After (Supabase) - 자동 Realtime 구독
import { useChat } from './hooks/useSupabase';

const { messages, loading, sendMessage } = useChat(requestId);

// 메시지 전송
const handleSend = () => {
  sendMessage(inputText);
  setInputText('');
  // Realtime이 자동으로 messages 배열에 추가
};
```

### 5. 전문가 관리

```jsx
// Before (Mock)
const experts = mockProfiles.filter(p => p.role === 'expert');

// After (Supabase)
import { useExperts } from './hooks/useSupabase';

const { experts, loading, approve } = useExperts({ approved: filterApproved });

// 승인 처리
await approve(expertId, true);  // 승인
await approve(expertId, false); // 승인 취소
```

### 6. 고객 관리

```jsx
import { useCustomers } from './hooks/useSupabase';

const { customers, loading } = useCustomers({ search: searchText });
// customers에 totalRequests, completedRequests, totalSpent 포함됨
```

### 7. 리뷰 관리

```jsx
import { useReviews } from './hooks/useSupabase';

const { reviews, loading, toggleVisibility } = useReviews({ rating: ratingFilter });

// 리뷰 숨김
await toggleVisibility(reviewId, false);
```

### 8. 정산 관리

```jsx
import { useSettlements } from './hooks/useSupabase';

const { settlements, kpi, loading, pay, payBatch } = useSettlements({ status: statusFilter });

// 단건 지급
await pay(settlementId);

// 일괄 지급
const pendingIds = settlements.filter(s => s.status === 'PENDING').map(s => s.id);
await payBatch(pendingIds);

// KPI
<KPICard label="정산 대기" value={formatMoney(kpi.pendingTotal)} />
```

### 9. 알림 센터

```jsx
import { useNotifications } from './hooks/useSupabase';

const { notifications, unreadCount, loading, markRead } = useNotifications({ type: typeFilter });

// 모두 읽음
await markRead();

// 선택 읽음
await markRead([notifId1, notifId2]);

// 새 알림은 Realtime으로 자동 추가됨
```

### 10. 통계

```jsx
import { useStatistics } from './hooks/useSupabase';

const startDate = '2026-02-11'; // 7일 전
const endDate = '2026-02-18';   // 오늘
const { statistics, loading } = useStatistics(startDate, endDate);

// 차트 데이터 바인딩
<BarChart data={statistics?.daily_requests?.map(d => ({ label: d.date, value: d.count }))} />
<LineChart data={statistics?.daily_revenue?.map(d => ({ label: d.date, value: d.amount }))} />
```

### 11. 설정

```jsx
import { useSettings } from './hooks/useSupabase';

const { settings: platformSettings, update } = useSettings();

// 수수료율 변경
await update('fee_rate', { rate: 25.0 });
```

## ⚡ Realtime 자동 반영 요약

| 기능 | 자동 업데이트 |
|------|--------------|
| 새 요청 접수 | ✅ useRequests가 자동 추가 |
| 상태 변경 | ✅ useRequests가 자동 반영 |
| 새 채팅 메시지 | ✅ useChat가 자동 추가 |
| 새 알림 | ✅ useNotifications가 자동 추가 |
| 정산/리뷰 | 수동 refresh() 호출 |

## 🔑 환경변수 (.env)

```
VITE_SUPABASE_URL=https://[project-id].supabase.co
VITE_SUPABASE_ANON_KEY=[your-anon-key]
```
