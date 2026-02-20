import React, { useState } from 'react';
import Header from '../components/Header';
import KPIBox from '../components/KPIBox';
import SettlementTable from '../components/SettlementTable';
import { T, MOCK_SETTLEMENTS, fmt } from '../lib/supabase';

export default function Settlements() {
  const [data, setData] = useState(MOCK_SETTLEMENTS);
  const [statusFilter, setStatusFilter] = useState("");

  const pending = data.filter(s=>s.status==="PENDING");
  const paid = data.filter(s=>s.status==="PAID");
  const filtered = statusFilter ? data.filter(s=>s.status===statusFilter) : data;

  const handlePay = (id) => {
    setData(prev => prev.map(s => s.id===id ? {...s, status:"PAID", paid_at:new Date().toISOString()} : s));
  };

  const handlePayAll = () => {
    setData(prev => prev.map(s => s.status==="PENDING" ? {...s, status:"PAID", paid_at:new Date().toISOString()} : s));
  };

  return (
    <div>
      <Header title="정산 관리" subtitle={`전체 ${data.length}건`}>
        {pending.length > 0 && <button onClick={handlePayAll} style={{ padding:"8px 18px",borderRadius:8,border:"none",background:T.accent.green,color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer" }}>일괄 지급 ({pending.length}건)</button>}
      </Header>
      <div style={{ padding:24, display:"flex", flexDirection:"column", gap:20 }}>
        <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
          <KPIBox icon="⏳" label="정산 대기" value={fmt.money(pending.reduce((s,r)=>s+r.payout_amount,0))} sub={`${pending.length}건`} color={T.accent.orange} />
          <KPIBox icon="✅" label="지급 완료" value={fmt.money(paid.reduce((s,r)=>s+r.payout_amount,0))} sub={`${paid.length}건`} color={T.accent.green} />
          <KPIBox icon="🏦" label="총 수수료" value={fmt.money(data.reduce((s,r)=>s+r.platform_fee,0))} color={T.accent.purple} />
          <KPIBox icon="💵" label="총 거래액" value={fmt.money(data.reduce((s,r)=>s+r.total_amount,0))} color={T.accent.blue} />
        </div>

        <div style={{ display:"flex", gap:12 }}>
          <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} style={{ background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"8px 12px", fontSize:13, outline:"none" }}>
            <option value="">전체</option>
            <option value="PENDING">대기</option>
            <option value="PAID">지급완료</option>
          </select>
        </div>

        <SettlementTable settlements={filtered} onPay={handlePay} />
      </div>
    </div>
  );
}
