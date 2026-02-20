import React from 'react';
import { T, CATEGORIES } from '../lib/theme';

export default function Home({ onSelectCategory }) {
  return (
    <div style={{ padding:20 }}>
      <div style={{ marginBottom:24 }}>
        <div style={{ fontSize:22, fontWeight:700 }}>오늘해줌 🛠️</div>
        <div style={{ fontSize:14, color:T.text.secondary, marginTop:4 }}>어떤 도움이 필요하세요?</div>
      </div>

      {/* 배너 */}
      <div style={{ background:"linear-gradient(135deg, #1E3A5F, #4C1D95)", borderRadius:14, padding:24, marginBottom:24 }}>
        <div style={{ fontSize:16, fontWeight:600 }}>첫 이용 할인 🎉</div>
        <div style={{ fontSize:13, color:T.text.secondary, marginTop:6 }}>첫 서비스 요청 시 10% 할인</div>
      </div>

      {/* 카테고리 그리드 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {CATEGORIES.map(cat => (
          <div key={cat.id} onClick={()=>onSelectCategory(cat)} style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, textAlign:"center", cursor:"pointer", transition:"all 0.15s" }}>
            <div style={{ fontSize:36, marginBottom:8 }}>{cat.icon}</div>
            <div style={{ fontSize:14, fontWeight:600 }}>{cat.label}</div>
            <div style={{ fontSize:11, color:T.text.muted, marginTop:4 }}>{cat.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
