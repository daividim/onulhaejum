import React, { useState, useMemo } from 'react';
import Header from '../components/Header';
import KPIBox from '../components/KPIBox';
import RequestTable from '../components/RequestTable';
import RequestDetailDrawer from '../components/RequestDetailDrawer';
import { T, STATUS, CATEGORIES, fmt } from '../lib/supabase';

export default function Requests({ requests, onUpdate }) {
  const [statusFilter, setStatusFilter] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    let f = requests;
    if (statusFilter) f = f.filter(r => r.status === statusFilter);
    if (catFilter) f = f.filter(r => r.category === catFilter);
    if (search) f = f.filter(r => r.customer_name.includes(search) || r.description.includes(search) || r.id.includes(search));
    return f;
  }, [requests, statusFilter, catFilter, search]);

  const handleUpdate = (updated) => {
    onUpdate(updated);
    setSelected(updated);
  };

  return (
    <div>
      <Header title="요청 관리" subtitle={`전체 ${requests.length}건`} />
      <div style={{ padding:24, display:"flex", flexDirection:"column", gap:20 }}>
        <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
          <KPIBox icon="📋" label="전체" value={requests.length} color={T.accent.blue} />
          <KPIBox icon="🔄" label="진행중" value={requests.filter(r=>["CONSULTING","ASSIGNED","IN_PROGRESS"].includes(r.status)).length} color={T.accent.purple} />
          <KPIBox icon="✅" label="완료" value={requests.filter(r=>r.status==="COMPLETED").length} color={T.accent.green} />
          <KPIBox icon="❌" label="취소" value={requests.filter(r=>r.status==="CANCELLED").length} color={T.accent.red} />
        </div>

        {/* Filters */}
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" }}>
          <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} style={{ background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"8px 12px", fontSize:13, outline:"none" }}>
            <option value="">전체 상태</option>
            {Object.entries(STATUS).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
          </select>
          <select value={catFilter} onChange={e=>setCatFilter(e.target.value)} style={{ background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"8px 12px", fontSize:13, outline:"none" }}>
            <option value="">전체 카테고리</option>
            {Object.entries(CATEGORIES).map(([k,v])=><option key={k} value={k}>{v}</option>)}
          </select>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="고객명 / 설명 / ID 검색" style={{ background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"8px 14px", fontSize:13, outline:"none", width:240 }} />
          <div style={{ marginLeft:"auto", fontSize:13, color:T.text.muted }}>검색 결과: <strong style={{color:T.text.primary}}>{filtered.length}</strong>건</div>
        </div>

        <RequestTable requests={filtered} onSelect={setSelected} />
      </div>

      {selected && <RequestDetailDrawer request={selected} onClose={()=>setSelected(null)} onUpdate={handleUpdate} />}
    </div>
  );
}
