import { createClient } from '@supabase/supabase-js';

// ── Supabase Client ──
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || '',
  import.meta.env.VITE_SUPABASE_ANON_KEY || ''
);

// ── Theme Tokens ──
export const T = {
  bg:     { primary:"#0B0E14", secondary:"#111620", tertiary:"#171D2A", card:"#151B28", hover:"#1C2436", drawer:"#111620" },
  text:   { primary:"#E8ECF4", secondary:"#8B95A8", muted:"#5A6478", accent:"#3B82F6" },
  border: { default:"#1E2738", light:"#2A3448", focus:"#3B82F6" },
  accent: { blue:"#3B82F6", green:"#10B981", orange:"#F59E0B", red:"#EF4444", purple:"#8B5CF6", pink:"#EC4899", cyan:"#06B6D4" },
};

export const STATUS = {
  REQUESTED:   { bg:"#374151", text:"#9CA3AF", label:"접수대기" },
  CONSULTING:  { bg:"#1E3A5F", text:"#60A5FA", label:"상담중" },
  ASSIGNED:    { bg:"#7C2D12", text:"#FB923C", label:"배정완료" },
  IN_PROGRESS: { bg:"#4C1D95", text:"#A78BFA", label:"진행중" },
  COMPLETED:   { bg:"#14532D", text:"#4ADE80", label:"완료" },
  CANCELLED:   { bg:"#7F1D1D", text:"#F87171", label:"취소" },
};

export const PAY_STATUS = {
  UNPAID:   { bg:"#7F1D1D", text:"#F87171", label:"미결제" },
  PAID:     { bg:"#14532D", text:"#4ADE80", label:"결제완료" },
  REFUNDED: { bg:"#7C2D12", text:"#FB923C", label:"환불" },
};

export const SETTLE_STATUS = {
  PENDING: { bg:"#7C2D12", text:"#FB923C", label:"대기" },
  PAID:    { bg:"#14532D", text:"#4ADE80", label:"지급완료" },
};

export const CATEGORIES = {
  home_repair:"집수리", plumbing:"배관", cleaning:"청소",
  moving:"짐정리", car_wash:"세차", appliance:"가전수리",
};

// ── Formatters ──
export const fmt = {
  date(iso) { if(!iso) return "-"; const d=new Date(iso); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; },
  money(n) { if(n==null) return "-"; return n.toLocaleString("ko-KR")+"원"; },
  dateOnly(iso) { if(!iso) return "-"; const d=new Date(iso); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`; },
  ago(iso) { const d=Date.now()-new Date(iso).getTime(); if(d<60000) return "방금 전"; if(d<3600000) return `${Math.floor(d/60000)}분 전`; if(d<86400000) return `${Math.floor(d/3600000)}시간 전`; return `${Math.floor(d/86400000)}일 전`; },
};

// ── Mock Data ──
export const MOCK_PROFILES = [
  { id:"e1", role:"expert", name:"김철수", phone:"010-1234-5678", rating_avg:4.8, is_approved:true, bank:"국민은행", account:"123-456-789012", specialties:["home_repair","plumbing"], bio:"10년 경력", joined:"2025-06-15" },
  { id:"e2", role:"expert", name:"이영희", phone:"010-2345-6789", rating_avg:4.5, is_approved:true, bank:"신한은행", account:"234-567-890123", specialties:["cleaning","moving"], bio:"청소 전문", joined:"2025-07-20" },
  { id:"e3", role:"expert", name:"박민수", phone:"010-3456-7890", rating_avg:4.2, is_approved:false, bank:"하나은행", account:"345-678-901234", specialties:["car_wash"], bio:"세차 전문가 지원", joined:"2026-01-10" },
  { id:"e4", role:"expert", name:"최지현", phone:"010-4567-8901", rating_avg:4.9, is_approved:true, bank:"우리은행", account:"456-789-012345", specialties:["appliance","home_repair"], bio:"가전 수리 15년", joined:"2025-08-01" },
  { id:"e5", role:"expert", name:"정대호", phone:"010-5678-9012", rating_avg:3.8, is_approved:true, bank:"농협은행", account:"567-890-123456", specialties:["plumbing"], bio:"배관 전문", joined:"2025-09-15" },
  { id:"c1", role:"customer", name:"홍길동", phone:"010-9876-5432", email:"hong@naver.com", joined:"2025-10-01", address:"부산시 해운대구" },
  { id:"c2", role:"customer", name:"김서현", phone:"010-8765-4321", email:"kim@naver.com", joined:"2025-10-15", address:"부산시 수영구" },
  { id:"c3", role:"customer", name:"이준호", phone:"010-7654-3210", email:"lee@naver.com", joined:"2025-11-01", address:"부산시 남구" },
  { id:"c4", role:"customer", name:"박소연", phone:"010-6543-2109", email:"park@naver.com", joined:"2025-12-01", address:"부산시 동래구" },
  { id:"c5", role:"customer", name:"최태영", phone:"010-5432-1098", email:"choi@naver.com", joined:"2026-01-01", address:"부산시 부산진구" },
];

const catKeys = Object.keys(CATEGORIES);
const statuses = ["REQUESTED","CONSULTING","ASSIGNED","IN_PROGRESS","COMPLETED","CANCELLED"];
const descs = ["화장실 수전 교체","이사 후 짐정리","SUV 세차","에어컨 청소","세탁기 배수 수리","싱크대 누수","원룸 짐정리","소형차 실내세차","욕실 타일 보수","보일러 점검","방충망 교체","잠금장치 수리"];
const addrs = ["부산시 해운대구 우동","부산시 수영구 광안동","부산시 남구 대연동","부산시 동래구 명륜동","부산시 부산진구 부전동"];
const customers = MOCK_PROFILES.filter(p=>p.role==="customer");
const experts = MOCK_PROFILES.filter(p=>p.role==="expert"&&p.is_approved);

export const MOCK_REQUESTS = Array.from({length:25},(_,i)=>{
  const st = statuses[i<4?0:i<7?1:i<11?2:i<16?3:i<21?4:5];
  const c = customers[i%customers.length];
  const e = ["ASSIGNED","IN_PROGRESS","COMPLETED"].includes(st)?experts[i%experts.length]:null;
  const price = st==="REQUESTED"?null:Math.floor(Math.random()*30+5)*10000;
  const d = new Date(); d.setDate(d.getDate()-Math.floor(i/4)); d.setHours(9+(i%10),(i*17)%60);
  return { id:`req-${String(i+1).padStart(3,"0")}`, customer_id:c.id, customer_name:c.name, customer_phone:c.phone, expert_id:e?.id||null, expert_name:e?.name||null, category:catKeys[i%catKeys.length], description:descs[i%descs.length], address:addrs[i%addrs.length], status:st, price, payment_status:st==="COMPLETED"?"PAID":"UNPAID", created_at:d.toISOString(), updated_at:d.toISOString() };
});

export const MOCK_SETTLEMENTS = Array.from({length:15},(_,i)=>{
  const e=experts[i%experts.length]; const total=Math.floor(Math.random()*30+5)*10000; const fee=total*0.2;
  return { id:`stl-${String(i+1).padStart(3,"0")}`, expert_id:e.id, expert_name:e.name, request_id:`req-${String(i+1).padStart(3,"0")}`, category:catKeys[i%catKeys.length], total_amount:total, platform_fee:fee, payout_amount:total-fee, status:i<6?"PENDING":"PAID", paid_at:i>=6?new Date(Date.now()-(i-6)*86400000).toISOString():null };
});

export const MOCK_REVIEWS = [
  { id:"rv1", request_id:"req-017", expert_id:"e1", customer_name:"홍길동", rating:5, comment:"매우 친절하고 깔끔하게 작업해주셨습니다!", created_at:new Date(Date.now()-86400000).toISOString() },
  { id:"rv2", request_id:"req-018", expert_id:"e2", customer_name:"김서현", rating:4, comment:"시간 약속 잘 지켜주셨어요.", created_at:new Date(Date.now()-172800000).toISOString() },
  { id:"rv3", request_id:"req-019", expert_id:"e1", customer_name:"이준호", rating:5, comment:"다음에도 같은 분 부탁드려요!", created_at:new Date(Date.now()-259200000).toISOString() },
  { id:"rv4", request_id:"req-020", expert_id:"e4", customer_name:"박소연", rating:4, comment:"가전 수리 완벽!", created_at:new Date(Date.now()-345600000).toISOString() },
  { id:"rv5", request_id:"req-021", expert_id:"e5", customer_name:"최태영", rating:3, comment:"작업은 됐지만 시간이 좀 걸렸어요.", created_at:new Date(Date.now()-432000000).toISOString() },
  { id:"rv6", request_id:"req-016", expert_id:"e1", customer_name:"홍길동", rating:5, comment:"역시 김철수 전문가!", created_at:new Date(Date.now()-518400000).toISOString() },
  { id:"rv7", request_id:"req-015", expert_id:"e2", customer_name:"김서현", rating:5, comment:"청소 깨끗!", created_at:new Date(Date.now()-604800000).toISOString() },
  { id:"rv8", request_id:"req-014", expert_id:"e4", customer_name:"이준호", rating:4, comment:"에어컨 수리 빠르고 정확.", created_at:new Date(Date.now()-691200000).toISOString() },
];

export const MOCK_NOTIFICATIONS = [
  { id:"n1", type:"new_request", icon:"📥", message:"새 요청 접수: 화장실 수전 교체 (홍길동)", time:new Date(Date.now()-120000).toISOString(), read:false },
  { id:"n2", type:"chat", icon:"💬", message:"새 메시지: 김서현님이 채팅을 보냈습니다", time:new Date(Date.now()-300000).toISOString(), read:false },
  { id:"n3", type:"status", icon:"✅", message:"작업 완료: req-017 김철수 전문가 완료 보고", time:new Date(Date.now()-600000).toISOString(), read:false },
  { id:"n4", type:"expert", icon:"👷", message:"전문가 신규 가입: 박민수 (승인 대기)", time:new Date(Date.now()-1800000).toISOString(), read:true },
  { id:"n5", type:"review", icon:"⭐", message:"새 리뷰: 홍길동님이 ★5 리뷰 작성", time:new Date(Date.now()-3600000).toISOString(), read:true },
  { id:"n6", type:"settlement", icon:"💰", message:"정산 요청: 이영희 192,000원 대기", time:new Date(Date.now()-7200000).toISOString(), read:true },
  { id:"n7", type:"new_request", icon:"📥", message:"새 요청 접수: 보일러 점검 (최태영)", time:new Date(Date.now()-10800000).toISOString(), read:true },
  { id:"n8", type:"status", icon:"⚡", message:"상태 변경: req-012 작업 시작됨", time:new Date(Date.now()-14400000).toISOString(), read:true },
];

export const MOCK_MESSAGES = (rid) => [
  { id:`m-${rid}-1`, sender_role:"customer", message:"안녕하세요, 서비스 문의드립니다.", created_at:new Date(Date.now()-2100000).toISOString() },
  { id:`m-${rid}-2`, sender_role:"admin", message:"네, 접수 확인했습니다.", created_at:new Date(Date.now()-1800000).toISOString() },
  { id:`m-${rid}-3`, sender_role:"customer", message:"빠른 처리 부탁드립니다.", created_at:new Date(Date.now()-1500000).toISOString() },
  { id:`m-${rid}-4`, sender_role:"admin", message:"전문가 배정 완료했습니다.", created_at:new Date(Date.now()-900000).toISOString() },
  { id:`m-${rid}-5`, sender_role:"expert", message:"안녕하세요, 내일 오전 방문 가능합니다.", created_at:new Date(Date.now()-600000).toISOString() },
];
