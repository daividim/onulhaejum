import React, { useState } from 'react';
import { T, STATUS, CATEGORIES, CAT_ICONS, MOCK_JOBS, fmt } from '../lib/theme';
import { StatusBadge } from '../components/UI';

export default function Jobs({ jobs, onSelect }) {
  const [filter, setFilter] = useState("all");

  const assigned = jobs.filter(j=>j.status==="ASSIGNED");
  const inProgress = jobs.filter(j=>j.status==="IN_PROGRESS");
  const completed = jobs.filter(j=>j.status==="COMPLETED");

  const filtered = filter==="all"?jobs : jobs.filter(j=>j.status===filter);

  return (
    <div style={{ padding:20 }}>
      <div style={{ fontSize:20, fontWeight:700, marginBottom:16 }}>내 작업 👷</div>

      {/* KPI */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:20 }}>
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:10, padding:14, textAlign:"center" }}>
          <div style={{ fontSize:22, fontWeight:700, color:T.accent.orange }}>{assigned.length}</div>
          <div style={{ fontSize:11, color:T.text.muted, marginTop:4 }}>배정됨</div>
        </div>
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:10, padding:14, textAlign:"center" }}>
          <div style={{ fontSize:22, fontWeight:700, color:T.accent.purple }}>{inProgress.length}</div>
          <div style={{ fontSize:11, color:T.text.muted, marginTop:4 }}>진행중</div>
        </div>
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:10, padding:14, textAlign:"center" }}>
          <div style={{ fontSize:22, fontWeight:700, color:T.accent.green }}>{completed.length}</div>
          <div style={{ fontSize:11, color:T.text.muted, marginTop:4 }}>완료</div>
        </div>
      </div>

      {/* 필터 */}
      <div style={{ display:"flex", gap:6, marginBottom:16 }}>
        {[{id:"all",label:"전체"},{id:"ASSIGNED",label:"배정됨"},{id:"IN_PROGRESS",label:"진행중"},{id:"COMPLETED",label:"완료"}].map(f => (
          <button key={f.id} onClick={()=>setFilter(f.id)} style={{ padding:"6px 14px", borderRadius:20, border:"none", background:filter===f.id?T.accent.blue:T.bg.tertiary, color:filter===f.id?"#fff":T.text.secondary, fontSize:12, fontWeight:500, cursor:"pointer" }}>{f.label}</button>
        ))}
      </div>

      {/* 작업 카드 */}
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {filtered.map(j => (
          <div key={j.id} onClick={()=>onSelect(j)} style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:16, cursor:"pointer" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span style={{ fontSize:22 }}>{CAT_ICONS[j.category]||"🔧"}</span>
                <div>
                  <div style={{ fontSize:14, fontWeight:600 }}>{j.description}</div>
                  <div style={{ fontSize:12, color:T.text.muted, marginTop:2 }}>👤 {j.customer_name}</div>
                </div>
              </div>
              <StatusBadge status={j.status} />
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:12 }}>
              <span style={{ color:T.text.muted }}>📍 {j.address.split(" ").slice(0,3).join(" ")}</span>
              <span style={{ fontWeight:600, color:T.accent.blue }}>{fmt.money(j.price)}</span>
            </div>
          </div>
        ))}
        {filtered.length===0 && <div style={{ padding:40, textAlign:"center", color:T.text.muted }}>작업이 없습니다</div>}
      </div>
    </div>
  );
}
