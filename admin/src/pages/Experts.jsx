import React, { useState } from 'react';
import Header from '../components/Header';
import KPIBox from '../components/KPIBox';
import ExpertTable from '../components/ExpertTable';
import { T, CATEGORIES, MOCK_PROFILES, MOCK_REQUESTS, fmt } from '../lib/supabase';

export default function Experts() {
  const [experts, setExperts] = useState(MOCK_PROFILES.filter(p=>p.role==="expert"));
  const [search, setSearch] = useState("");
  const [filterApproved, setFilterApproved] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = experts.filter(e => {
    if (search && !e.name.includes(search) && !e.phone.includes(search)) return false;
    if (filterApproved==="true" && !e.is_approved) return false;
    if (filterApproved==="false" && e.is_approved) return false;
    return true;
  });

  const handleApprove = (id, approved) => {
    setExperts(prev => prev.map(e => e.id===id ? {...e, is_approved:approved} : e));
  };

  const approved = experts.filter(e=>e.is_approved);

  return (
    <div>
      <Header title="전문가 관리" subtitle={`전체 ${experts.length}명`} />
      <div style={{ padding:24, display:"flex", flexDirection:"column", gap:20 }}>
        <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
          <KPIBox icon="👷" label="전체" value={experts.length} sub="명" color={T.accent.blue} />
          <KPIBox icon="✅" label="승인됨" value={approved.length} sub="명" color={T.accent.green} />
          <KPIBox icon="⏳" label="대기중" value={experts.length-approved.length} sub="명" color={T.accent.orange} />
          <KPIBox icon="⭐" label="평균 평점" value={(approved.reduce((s,e)=>s+e.rating_avg,0)/approved.length||0).toFixed(1)} color={T.accent.orange} />
        </div>

        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="이름 / 전화번호 검색" style={{ background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"8px 14px", fontSize:13, outline:"none", width:240 }} />
          <select value={filterApproved} onChange={e=>setFilterApproved(e.target.value)} style={{ background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"8px 12px", fontSize:13, outline:"none" }}>
            <option value="">전체</option>
            <option value="true">승인됨</option>
            <option value="false">대기중</option>
          </select>
        </div>

        <ExpertTable experts={filtered} onApprove={handleApprove} onSelect={setSelected} />
      </div>

      {/* Expert Detail Modal */}
      {selected && <>
        <div onClick={()=>setSelected(null)} style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:999 }} />
        <div style={{ position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:480,maxHeight:"80vh",background:T.bg.drawer,borderRadius:16,border:`1px solid ${T.border.default}`,zIndex:1000,overflow:"auto",boxShadow:"0 20px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ padding:"18px 24px",borderBottom:`1px solid ${T.border.default}`,display:"flex",justifyContent:"space-between" }}>
            <div style={{ fontSize:16,fontWeight:700 }}>👷 {selected.name}</div>
            <button onClick={()=>setSelected(null)} style={{ background:"none",border:"none",color:T.text.secondary,fontSize:20,cursor:"pointer" }}>✕</button>
          </div>
          <div style={{ padding:24, display:"flex", flexDirection:"column", gap:12 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[["연락처",selected.phone],["평점",`★ ${selected.rating_avg}`],["은행",selected.bank||"-"],["계좌",selected.account||"-"],["전문분야",selected.specialties.map(s=>CATEGORIES[s]).join(", ")],["가입일",fmt.dateOnly(selected.joined)]].map(([l,v])=>
                <div key={l} style={{ background:T.bg.tertiary,padding:"10px 14px",borderRadius:8 }}>
                  <div style={{ fontSize:11,color:T.text.muted,marginBottom:4 }}>{l}</div>
                  <div style={{ fontSize:13,fontWeight:500 }}>{v}</div>
                </div>
              )}
            </div>
            {selected.bio && <div style={{ background:T.bg.tertiary,padding:"10px 14px",borderRadius:8 }}><div style={{ fontSize:11,color:T.text.muted,marginBottom:4 }}>소개</div><div style={{ fontSize:13,lineHeight:1.5 }}>{selected.bio}</div></div>}
          </div>
        </div>
      </>}
    </div>
  );
}
