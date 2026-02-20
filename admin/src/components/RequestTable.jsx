import React, { useState } from 'react';
import { T, STATUS, PAY_STATUS, CATEGORIES, fmt } from '../lib/supabase';

const Badge = ({ type, map }) => { const c=map[type]||{bg:"#374151",text:"#9CA3AF",label:type}; return <span style={{ display:"inline-block",padding:"3px 10px",borderRadius:6,fontSize:12,fontWeight:600,background:c.bg,color:c.text }}>{c.label}</span>; };
const TH = ({children}) => <th style={{ padding:"12px 14px",textAlign:"left",fontSize:12,fontWeight:600,color:T.text.muted,textTransform:"uppercase",letterSpacing:0.8,borderBottom:`1px solid ${T.border.default}`,background:T.bg.tertiary,whiteSpace:"nowrap" }}>{children}</th>;
const TD = ({children,style}) => <td style={{ padding:"12px 14px",fontSize:13,color:T.text.primary,borderBottom:`1px solid ${T.border.default}`,...style }}>{children}</td>;

export default function RequestTable({ requests, onSelect }) {
  const [hov, setHov] = useState(null);
  return (
    <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, overflow:"hidden" }}>
      <table style={{ width:"100%", borderCollapse:"collapse" }}>
        <thead><tr><TH>ID</TH><TH>카테고리</TH><TH>고객</TH><TH>설명</TH><TH>상태</TH><TH>결제</TH><TH>금액</TH><TH>접수일</TH></tr></thead>
        <tbody>
          {requests.map(r => (
            <tr key={r.id} onClick={()=>onSelect(r)} onMouseEnter={()=>setHov(r.id)} onMouseLeave={()=>setHov(null)} style={{ background:hov===r.id?T.bg.hover:"transparent", cursor:"pointer", transition:"background 0.15s" }}>
              <TD style={{ fontFamily:"monospace",fontSize:12,color:T.text.muted }}>{r.id}</TD>
              <TD>{CATEGORIES[r.category]||r.category}</TD>
              <TD style={{ fontWeight:500 }}>{r.customer_name}</TD>
              <TD style={{ maxWidth:200,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:T.text.secondary }}>{r.description}</TD>
              <TD><Badge type={r.status} map={STATUS} /></TD>
              <TD><Badge type={r.payment_status} map={PAY_STATUS} /></TD>
              <TD style={{ fontWeight:500 }}>{fmt.money(r.price)}</TD>
              <TD style={{ color:T.text.secondary,fontSize:12 }}>{fmt.date(r.created_at)}</TD>
            </tr>
          ))}
        </tbody>
      </table>
      {requests.length===0 && <div style={{ padding:60,textAlign:"center",color:T.text.muted }}>요청이 없습니다</div>}
    </div>
  );
}
