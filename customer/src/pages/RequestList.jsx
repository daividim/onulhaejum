import React, { useState } from 'react';
import { T, STATUS, CATEGORIES, MOCK_REQUESTS, fmt } from '../lib/theme';
import { StatusBadge } from '../components/UI';

export default function RequestList({ onSelect }) {
  const [filter, setFilter] = useState("all");
  const catMap = {}; CATEGORIES.forEach(c => catMap[c.id] = c);

  const filtered = filter === "all" ? MOCK_REQUESTS
    : filter === "active" ? MOCK_REQUESTS.filter(r => !["COMPLETED","CANCELLED"].includes(r.status))
    : MOCK_REQUESTS.filter(r => r.status === filter);

  return (
    <div style={{ padding:20 }}>
      <div style={{ fontSize:20, fontWeight:700, marginBottom:16 }}>내 요청</div>

      {/* 필터 */}
      <div style={{ display:"flex", gap:6, overflowX:"auto", marginBottom:16, paddingBottom:4 }}>
        {[{id:"all",label:"전체"},{id:"active",label:"진행중"},{id:"COMPLETED",label:"완료"},{id:"CANCELLED",label:"취소"}].map(f => (
          <button key={f.id} onClick={()=>setFilter(f.id)} style={{ padding:"6px 14px", borderRadius:20, border:"none", background:filter===f.id?T.accent.blue:T.bg.tertiary, color:filter===f.id?"#fff":T.text.secondary, fontSize:12, fontWeight:500, cursor:"pointer", whiteSpace:"nowrap" }}>{f.label}</button>
        ))}
      </div>

      {/* 목록 */}
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {filtered.map(r => {
          const cat = catMap[r.category] || { icon:"🔧", label:r.category };
          return (
            <div key={r.id} onClick={()=>onSelect(r)} style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:16, cursor:"pointer" }}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:24 }}>{cat.icon}</span>
                  <div>
                    <div style={{ fontSize:14, fontWeight:600 }}>{r.description}</div>
                    <div style={{ fontSize:11, color:T.text.muted, marginTop:2 }}>{r.address}</div>
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ fontSize:12, color:T.text.muted }}>{fmt.ago(r.created_at)}</div>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  {r.expert_name && <span style={{ fontSize:12, color:T.text.secondary }}>👷 {r.expert_name}</span>}
                  {r.price && <span style={{ fontSize:13, fontWeight:600, color:T.accent.blue }}>{fmt.money(r.price)}</span>}
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <div style={{ padding:40, textAlign:"center", color:T.text.muted }}>요청 내역이 없습니다</div>}
      </div>
    </div>
  );
}
