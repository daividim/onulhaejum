export const T = {
  bg:     { primary:"#0B0E14", secondary:"#111620", tertiary:"#171D2A", card:"#151B28", hover:"#1C2436" },
  text:   { primary:"#E8ECF4", secondary:"#8B95A8", muted:"#5A6478" },
  border: { default:"#1E2738", light:"#2A3448", focus:"#3B82F6" },
  accent: { blue:"#3B82F6", green:"#10B981", orange:"#F59E0B", red:"#EF4444", purple:"#8B5CF6" },
};

export const STATUS = {
  ASSIGNED:    { bg:"#7C2D12", text:"#FB923C", label:"배정됨", icon:"📋" },
  IN_PROGRESS: { bg:"#4C1D95", text:"#A78BFA", label:"작업중", icon:"🔧" },
  COMPLETED:   { bg:"#14532D", text:"#4ADE80", label:"완료", icon:"✅" },
};

export const CATEGORIES = { home_repair:"집수리", plumbing:"배관", cleaning:"청소", moving:"짐정리", car_wash:"세차", appliance:"가전수리" };
export const CAT_ICONS = { home_repair:"🔧", plumbing:"🔩", cleaning:"🧹", moving:"📦", car_wash:"🚗", appliance:"🔌" };

export const fmt = {
  date(iso) { if(!iso) return "-"; const d=new Date(iso); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; },
  money(n) { if(n==null) return "-"; return n.toLocaleString("ko-KR")+"원"; },
  ago(iso) { const d=Date.now()-new Date(iso).getTime(); if(d<60000) return "방금 전"; if(d<3600000) return `${Math.floor(d/60000)}분 전`; if(d<86400000) return `${Math.floor(d/3600000)}시간 전`; return `${Math.floor(d/86400000)}일 전`; },
};

export const MOCK_JOBS = [
  { id:"req-001", category:"home_repair", description:"화장실 수전 교체", customer_name:"홍길동", customer_phone:"010-9876-5432", address:"부산시 해운대구 우동 123-4", status:"ASSIGNED", price:150000, created_at:new Date(Date.now()-3600000).toISOString() },
  { id:"req-002", category:"plumbing", description:"싱크대 누수 수리", customer_name:"김서현", customer_phone:"010-8765-4321", address:"부산시 수영구 광안동 56-7", status:"ASSIGNED", price:120000, created_at:new Date(Date.now()-7200000).toISOString() },
  { id:"req-003", category:"cleaning", description:"에어컨 청소 3대", customer_name:"이준호", customer_phone:"010-7654-3210", address:"부산시 남구 대연동 89-1", status:"IN_PROGRESS", price:180000, created_at:new Date(Date.now()-86400000).toISOString() },
  { id:"req-004", category:"appliance", description:"세탁기 배수 수리", customer_name:"박소연", customer_phone:"010-6543-2109", address:"부산시 동래구 명륜동 45-2", status:"IN_PROGRESS", price:100000, created_at:new Date(Date.now()-172800000).toISOString() },
  { id:"req-005", category:"car_wash", description:"SUV 세차", customer_name:"최태영", customer_phone:"010-5432-1098", address:"부산시 부산진구 부전동 78-3", status:"COMPLETED", price:80000, created_at:new Date(Date.now()-259200000).toISOString() },
  { id:"req-006", category:"home_repair", description:"방충망 교체", customer_name:"홍길동", customer_phone:"010-9876-5432", address:"부산시 해운대구 우동 123-4", status:"COMPLETED", price:60000, created_at:new Date(Date.now()-345600000).toISOString() },
];

export const MOCK_SETTLEMENTS = [
  { id:"stl-1", category:"car_wash", total:80000, fee:16000, payout:64000, status:"PENDING" },
  { id:"stl-2", category:"home_repair", total:60000, fee:12000, payout:48000, status:"PENDING" },
  { id:"stl-3", category:"cleaning", total:150000, fee:30000, payout:120000, status:"PAID", paid_at:new Date(Date.now()-86400000).toISOString() },
  { id:"stl-4", category:"plumbing", total:200000, fee:40000, payout:160000, status:"PAID", paid_at:new Date(Date.now()-172800000).toISOString() },
  { id:"stl-5", category:"home_repair", total:130000, fee:26000, payout:104000, status:"PAID", paid_at:new Date(Date.now()-259200000).toISOString() },
];
