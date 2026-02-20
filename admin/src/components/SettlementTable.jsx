import React, { useState } from 'react';
import { T, SETTLE_STATUS, CATEGORIES, fmt } from '../lib/supabase';

export default function SettlementTable({ settlements, onPay }) {
  const [hov,setHov] = useState(null);
  return (
    <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, overflow:"hidden" }}>
      <table style={{ width:"100%", borderCollapse:"collapse" }}>
        <thead><tr>
          {["ID","전문가","요청번호","카테고리","총액","수수료","지급액","상태","액션"].map(h=><th key={h} style={{ padding:"12px 14px",textAlign:"left",fontSize:12,fontWeight:600,color:T.text.muted,textTransform:"uppercase",letterSpacing:0.8,borderBottom:`1px solid ${T.border.default}`,background:T.bg.tertiary }}>{h}</th>)}
        </tr></thead>
        <tbody>
          {settlements.map(s=>(
            <tr key={s.id} onMouseEnter={()=>setHov(s.id)} onMouseLeave={()=>setHov(null)} style={{ background:hov===s.id?T.bg.hover:"transparent",transition:"background 0.15s" }}>
              <td style={{ padding:"12px 14px",fontSize:12,fontFamily:"monospace",color:T.text.muted,borderBottom:`1px solid ${T.border.default}` }}>{s.id}</td>
              <td style={{ padding:"12px 14px",fontSize:13,fontWeight:500,borderBottom:`1px solid ${T.border.default}` }}>{s.expert_name}</td>
              <td style={{ padding:"12px 14px",fontSize:12,fontFamily:"monospace",color:T.text.muted,borderBottom:`1px solid ${T.border.default}` }}>{s.request_id}</td>
              <td style={{ padding:"12px 14px",fontSize:13,color:T.text.secondary,borderBottom:`1px solid ${T.border.default}` }}>{CATEGORIES[s.category]||"-"}</td>
              <td style={{ padding:"12px 14px",fontSize:13,borderBottom:`1px solid ${T.border.default}` }}>{fmt.money(s.total_amount)}</td>
              <td style={{ padding:"12px 14px",fontSize:13,color:T.accent.red,borderBottom:`1px solid ${T.border.default}` }}>-{fmt.money(s.platform_fee)}</td>
              <td style={{ padding:"12px 14px",fontSize:13,fontWeight:600,color:T.accent.green,borderBottom:`1px solid ${T.border.default}` }}>{fmt.money(s.payout_amount)}</td>
              <td style={{ padding:"12px 14px",borderBottom:`1px solid ${T.border.default}` }}>
                <span style={{ padding:"3px 10px",borderRadius:6,fontSize:12,fontWeight:600,background:SETTLE_STATUS[s.status]?.bg,color:SETTLE_STATUS[s.status]?.text }}>{SETTLE_STATUS[s.status]?.label}</span>
              </td>
              <td style={{ padding:"12px 14px",borderBottom:`1px solid ${T.border.default}` }}>
                {s.status==="PENDING" && <button onClick={()=>onPay(s.id)} style={{ padding:"5px 12px",borderRadius:6,border:"none",background:T.accent.green,color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer" }}>지급</button>}
                {s.status==="PAID" && <span style={{ fontSize:12,color:T.text.muted }}>{fmt.date(s.paid_at)}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {settlements.length===0 && <div style={{ padding:60,textAlign:"center",color:T.text.muted }}>정산 내역이 없습니다</div>}
    </div>
  );
}
