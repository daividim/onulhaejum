export const T = {
  bg:     { primary:"#0B0E14", secondary:"#111620", tertiary:"#171D2A", card:"#151B28", hover:"#1C2436" },
  text:   { primary:"#E8ECF4", secondary:"#8B95A8", muted:"#5A6478" },
  border: { default:"#1E2738", light:"#2A3448", focus:"#3B82F6" },
  accent: { blue:"#3B82F6", green:"#10B981", orange:"#F59E0B", red:"#EF4444", purple:"#8B5CF6" },
};

export const STATUS = {
  REQUESTED:   { bg:"#374151", text:"#9CA3AF", label:"접수대기", icon:"📋" },
  CONSULTING:  { bg:"#1E3A5F", text:"#60A5FA", label:"상담중", icon:"💬" },
  ASSIGNED:    { bg:"#7C2D12", text:"#FB923C", label:"전문가 배정", icon:"👷" },
  IN_PROGRESS: { bg:"#4C1D95", text:"#A78BFA", label:"작업중", icon:"🔧" },
  COMPLETED:   { bg:"#14532D", text:"#4ADE80", label:"완료", icon:"✅" },
  CANCELLED:   { bg:"#7F1D1D", text:"#F87171", label:"취소", icon:"❌" },
};

export const CATEGORIES = [
  { id:"home_repair", icon:"🔧", label:"집수리", desc:"수전, 타일, 도어락 등" },
  { id:"plumbing",    icon:"🔩", label:"배관",   desc:"누수, 하수구, 보일러" },
  { id:"cleaning",    icon:"🧹", label:"청소",   desc:"입주, 에어컨, 정기청소" },
  { id:"moving",      icon:"📦", label:"짐정리", desc:"이사, 정리정돈, 수납" },
  { id:"car_wash",    icon:"🚗", label:"세차",   desc:"손세차, 실내, 외부" },
  { id:"appliance",   icon:"🔌", label:"가전수리", desc:"세탁기, 냉장고, TV" },
];

export const fmt = {
  date(iso) { if(!iso) return "-"; const d=new Date(iso); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; },
  money(n) { if(n==null) return "-"; return n.toLocaleString("ko-KR")+"원"; },
  ago(iso) { const d=Date.now()-new Date(iso).getTime(); if(d<60000) return "방금 전"; if(d<3600000) return `${Math.floor(d/60000)}분 전`; if(d<86400000) return `${Math.floor(d/3600000)}시간 전`; return `${Math.floor(d/86400000)}일 전`; },
};

// Mock 데이터
export const MOCK_REQUESTS = [
  { id:"req-001", category:"home_repair", description:"화장실 수전 교체", address:"부산시 해운대구 우동", status:"IN_PROGRESS", expert_name:"김철수", expert_rating:4.8, price:150000, created_at:new Date(Date.now()-86400000).toISOString() },
  { id:"req-002", category:"cleaning", description:"에어컨 청소 3대", address:"부산시 수영구 광안동", status:"ASSIGNED", expert_name:"이영희", expert_rating:4.5, price:120000, created_at:new Date(Date.now()-172800000).toISOString() },
  { id:"req-003", category:"car_wash", description:"SUV 손세차 + 실내", address:"부산시 남구 대연동", status:"COMPLETED", expert_name:"최지현", expert_rating:4.9, price:80000, created_at:new Date(Date.now()-259200000).toISOString() },
  { id:"req-004", category:"plumbing", description:"싱크대 누수 수리", address:"부산시 동래구 명륜동", status:"REQUESTED", expert_name:null, expert_rating:null, price:null, created_at:new Date(Date.now()-3600000).toISOString() },
  { id:"req-005", category:"moving", description:"원룸 이사 짐정리", address:"부산시 부산진구 부전동", status:"CONSULTING", expert_name:null, expert_rating:null, price:200000, created_at:new Date(Date.now()-7200000).toISOString() },
];

export const MOCK_MESSAGES = [
  { id:"m1", role:"system", text:"새 요청이 접수되었습니다.", time:new Date(Date.now()-2100000).toISOString() },
  { id:"m2", role:"admin", text:"접수 확인했습니다. 확인 후 안내드리겠습니다.", time:new Date(Date.now()-1800000).toISOString() },
  { id:"m3", role:"customer", text:"네 감사합니다!", time:new Date(Date.now()-1500000).toISOString() },
  { id:"m4", role:"admin", text:"전문가 배정 완료했습니다.", time:new Date(Date.now()-900000).toISOString() },
  { id:"m5", role:"expert", text:"안녕하세요, 내일 오전 방문 가능합니다.", time:new Date(Date.now()-600000).toISOString() },
];
