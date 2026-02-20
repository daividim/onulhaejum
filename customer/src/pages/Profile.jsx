import React from 'react';
import { T } from '../lib/theme';

export default function Profile() {
  return (
    <div style={{ padding:20 }}>
      <div style={{ fontSize:20, fontWeight:700, marginBottom:20 }}>내 정보</div>

      {/* 프로필 카드 */}
      <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
        <div style={{ width:52, height:52, borderRadius:"50%", background:T.accent.blue, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, fontWeight:700 }}>홍</div>
        <div>
          <div style={{ fontSize:16, fontWeight:600 }}>홍길동</div>
          <div style={{ fontSize:13, color:T.text.secondary, marginTop:2 }}>010-9876-5432</div>
          <div style={{ fontSize:12, color:T.text.muted, marginTop:2 }}>부산시 해운대구</div>
        </div>
      </div>

      {/* 이용 현황 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:20 }}>
        {[["5","총 요청"],["3","완료"],["480,000원","총 이용"]].map(([v,l]) => (
          <div key={l} style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:10, padding:14, textAlign:"center" }}>
            <div style={{ fontSize:16, fontWeight:700, color:T.accent.blue }}>{v}</div>
            <div style={{ fontSize:11, color:T.text.muted, marginTop:4 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* 메뉴 */}
      {[
        { icon:"📍", label:"주소 관리" },
        { icon:"💳", label:"결제 수단" },
        { icon:"🔔", label:"알림 설정" },
        { icon:"📞", label:"고객센터" },
        { icon:"ℹ️", label:"앱 정보" },
      ].map(item => (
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
