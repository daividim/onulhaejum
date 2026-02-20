import React, { useState } from 'react';
import { T, CATEGORIES, fmt } from '../lib/supabase';

const Star = ({rating}) => { const s=[]; for(let i=1;i<=5;i++) s.push(<span key={i} style={{color:i<=Math.round(rating)?"#F59E0B":"#374151",fontSize:14}}>★</span>); return <span>{s}</span>; };

export default function ExpertTable({ experts, onApprove, onSelect }) {
  const [hov,setHov] = useState(null);
  return (
    <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, overflow:"hidden" }}>
      <table style={{ width:"100%", borderCollapse:"collapse" }}>
        <thead><tr>
          {["이름","연락처","전문분야","평점","승인","액션"].map(h=><th key={h} style={{ padding:"12px 14px",textAlign:"left",fontSize:12,fontWeight:600,color:T.text.muted,textTransform:"uppercase",letterSpacing:0.8,borderBottom:`1px solid ${T.border.default}`,background:T.bg.tertiary }}>{h}</th>)}
        </tr></thead>
        <tbody>
          {experts.map(e=>(
            <tr key={e.id} onMouseEnter={()=>setHov(e.id)} onMouseLeave={()=>setHov(null)} style={{ background:hov===e.id?T.bg.hover:"transparent",transition:"background 0.15s" }}>
              <td style={{ padding:"12px 14px",fontSize:13,fontWeight:500,borderBottom:`1px solid ${T.border.default}` }}>{e.name}</td>
              <td style={{ padding:"12px 14px",fontSize:12,color:T.text.secondary,borderBottom:`1px solid ${T.border.default}` }}>{e.phone}</td>
              <td style={{ padding:"12px 14px",fontSize:12,color:T.text.secondary,borderBottom:`1px solid ${T.border.default}` }}>{e.specialties.map(s=>CATEGORIES[s]).join(", ")}</td>
              <td style={{ padding:"12px 14px",borderBottom:`1px solid ${T.border.default}` }}><Star rating={e.rating_avg}/> <span style={{fontSize:12,color:T.text.muted}}>{e.rating_avg}</span></td>
              <td style={{ padding:"12px 14px",borderBottom:`1px solid ${T.border.default}` }}>
                <span style={{ padding:"3px 10px",borderRadius:6,fontSize:12,fontWeight:600,background:e.is_approved?"#14532D":"#7F1D1D",color:e.is_approved?"#4ADE80":"#F87171" }}>{e.is_approved?"승인":"대기"}</span>
              </td>
              <td style={{ padding:"12px 14px",borderBottom:`1px solid ${T.border.default}` }}>
                <div style={{ display:"flex",gap:6 }}>
                  <button onClick={()=>onSelect(e)} style={{ padding:"5px 12px",borderRadius:6,border:"none",background:"transparent",color:T.accent.blue,fontSize:12,fontWeight:600,cursor:"pointer" }}>상세</button>
                  {!e.is_approved && <button onClick={()=>onApprove(e.id,true)} style={{ padding:"5px 12px",borderRadius:6,border:"none",background:T.accent.green,color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer" }}>승인</button>}
                  {e.is_approved && <button onClick={()=>onApprove(e.id,false)} style={{ padding:"5px 12px",borderRadius:6,border:"none",background:T.accent.red,color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer" }}>해제</button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
