import React from 'react';
import { T } from '../lib/theme';

export default function Profile() {
  return (
    <div style={{ padding:20 }}>
      <div style={{ fontSize:20, fontWeight:700, marginBottom:20 }}>내 정보</div>

      {/* 프로필 카드 */}
      <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
        <div style={{ width:52, height:52, borderRadius:"50%", background:T.accent.orange, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, fontWeight:700 }}>김</div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:16, fontWeight:600 }}>김철수</div>
          <div style={{ fontSize:13, color:T.text.secondary, marginTop:2 }}>010-1234-5678</div>
          <div style={{ display:"flex", alignItems:"center", gap:4, marginTop:4 }}>
            <span style={{ color:"#F59E0B" }}>★</span>
            <span style={{ fontSize:14, fontWeight:600, color:"#F59E0B" }}>4.8</span>
            <span style={{ fontSize:12, color:T.text.muted }}>(32건)</span>
          </div>
        </div>
        <span style={{ padding:"4px 10px", borderRadius:6, fontSize:11, fontWeight:600, background:"#14532D", color:"#4ADE80" }}>승인됨</span>
      </div>

      {/* 전문분야 */}
      <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:12, padding:16, marginBottom:16 }}>
        <div style={{ fontSize:13, color:T.text.muted, marginBottom:8 }}>전문 분야</div>
        <div style={{ display:"flex", gap:8 }}>
          {["🔧 집수리","🔩 배관"].map(s => (
            <span key={s} style={{ padding:"6px 12px", borderRadius:20, background:T.bg.tertiary, border:`1px solid ${T.border.default}`, fontSize:12 }}>{s}</span>
          ))}
        </div>
      </div>

      {/* 실적 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:20 }}>
        {[["32","총 완료"],["4.8","평균 평점"],["4,200,000원","총 수익"],["2026.06","가입일"]].map(([v,l]) => (
          <div key={l} style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:10, padding:14, textAlign:"center" }}>
            <div style={{ fontSize:16, fontWeight:700, color:T.accent.blue }}>{v}</div>
            <div style={{ fontSize:11, color:T.text.muted, marginTop:4 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* 메뉴 */}
      {[{icon:"✏️",label:"프로필 수정"},{icon:"🏦",label:"계좌 정보"},{icon:"🔔",label:"알림 설정"},{icon:"📞",label:"고객센터"}].map(item => (
        <div key={item.label} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:10, padding:"14px 16px", marginBottom:6, cursor:"pointer" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:16 }}>{item.icon}</span>
            <span style={{ fontSize:14 }}>{item.label}</span>
          </div>
          <span style={{ color:T.text.muted }}>›</span>
        </div>
      ))}

      <button style={{ width:"100%", padding:"12px", borderRadius:10, border:`1px solid ${T.accent.red}`, background:"transparent", color:T.accent.red, fontSize:13, fontWeight:600, cursor:"pointer", marginTop:16 }}>로그아웃</button>
    </div>
  );
}
