import React from 'react';
import { T, CATEGORIES, CAT_ICONS, fmt } from '../lib/theme';
import { PageHeader, StatusBadge } from '../components/UI';

export default function JobDetail({ job, onBack, onStatusChange }) {
  const j = job;

  return (
    <div style={{ paddingBottom:20 }}>
      <PageHeader title="작업 상세" onBack={onBack} />
      <div style={{ padding:20, display:"flex", flexDirection:"column", gap:16 }}>

        {/* 상태 + 카테고리 */}
        <div style={{ textAlign:"center", padding:20 }}>
          <StatusBadge status={j.status} />
          <div style={{ fontSize:32, marginTop:12 }}>{CAT_ICONS[j.category]||"🔧"}</div>
          <div style={{ fontSize:16, fontWeight:600, marginTop:8 }}>{j.description}</div>
          <div style={{ fontSize:20, fontWeight:700, color:T.accent.blue, marginTop:8 }}>{fmt.money(j.price)}</div>
        </div>

        {/* 고객 정보 */}
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:12, padding:16 }}>
          <div style={{ fontSize:14, fontWeight:600, color:T.accent.blue, marginBottom:12 }}>고객 정보</div>
          {[["고객명",j.customer_name],["연락처",j.customer_phone],["주소",j.address],["접수일",fmt.date(j.created_at)]].map(([l,v]) => (
            <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${T.border.default}` }}>
              <span style={{ fontSize:13, color:T.text.muted }}>{l}</span>
              <span style={{ fontSize:13 }}>{v}</span>
            </div>
          ))}
          {/* 전화 버튼 */}
          <a href={`tel:${j.customer_phone}`} style={{ display:"block", textAlign:"center", marginTop:12, padding:"10px", borderRadius:8, background:T.accent.green, color:"#fff", fontSize:13, fontWeight:600, textDecoration:"none" }}>📞 고객에게 전화</a>
        </div>

        {/* 액션 버튼 */}
        {j.status === "ASSIGNED" && (
          <div style={{ display:"flex", gap:10 }}>
            <button onClick={onBack} style={{ flex:1, padding:"14px", borderRadius:10, border:`1px solid ${T.accent.red}`, background:"transparent", color:T.accent.red, fontSize:14, fontWeight:600, cursor:"pointer" }}>거절</button>
            <button onClick={()=>onStatusChange(j.id,"IN_PROGRESS")} style={{ flex:2, padding:"14px", borderRadius:10, border:"none", background:T.accent.blue, color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer" }}>수락 및 작업 시작</button>
          </div>
        )}

        {j.status === "IN_PROGRESS" && (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {/* 완료 사진 */}
            <div style={{ background:T.bg.tertiary, border:`1px solid ${T.border.default}`, borderRadius:10, padding:24, textAlign:"center", cursor:"pointer" }}>
              <div style={{ fontSize:28, color:T.accent.orange }}>📷</div>
              <div style={{ fontSize:13, color:T.accent.orange, fontWeight:600, marginTop:6 }}>완료 사진 촬영</div>
            </div>
            <button onClick={()=>onStatusChange(j.id,"COMPLETED")} style={{ width:"100%", padding:"14px", borderRadius:10, border:"none", background:T.accent.green, color:"#fff", fontSize:15, fontWeight:600, cursor:"pointer" }}>✅ 작업 완료</button>
          </div>
        )}

        {j.status === "COMPLETED" && (
          <div style={{ background:T.bg.card, borderRadius:12, padding:24, textAlign:"center" }}>
            <div style={{ fontSize:48 }}>✅</div>
            <div style={{ fontSize:16, fontWeight:700, color:T.accent.green, marginTop:8 }}>작업 완료</div>
            <div style={{ fontSize:13, color:T.text.muted, marginTop:4 }}>고객 리뷰를 기다리고 있습니다</div>
          </div>
        )}
      </div>
    </div>
  );
}
