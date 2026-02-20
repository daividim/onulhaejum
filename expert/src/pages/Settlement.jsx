import React from 'react';
import { T, CATEGORIES, CAT_ICONS, MOCK_SETTLEMENTS, fmt } from '../lib/theme';

export default function Settlement() {
  const pending = MOCK_SETTLEMENTS.filter(s=>s.status==="PENDING");
  const paid = MOCK_SETTLEMENTS.filter(s=>s.status==="PAID");
  const pendingTotal = pending.reduce((s,r)=>s+r.payout,0);
  const paidTotal = paid.reduce((s,r)=>s+r.payout,0);

  return (
    <div style={{ padding:20 }}>
      <div style={{ fontSize:20, fontWeight:700, marginBottom:16 }}>정산 💰</div>

      {/* 요약 카드 */}
      <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <span style={{ fontSize:13, color:T.text.secondary }}>정산 대기</span>
          <span style={{ fontSize:22, fontWeight:700, color:T.accent.orange }}>{fmt.money(pendingTotal)}</span>
        </div>
        <div style={{ height:1, background:T.border.default, marginBottom:16 }} />
        <div style={{ display:"flex", justifyContent:"space-between" }}>
          <div>
            <div style={{ fontSize:11, color:T.text.muted }}>이번달 수익</div>
            <div style={{ fontSize:14, fontWeight:600, color:T.accent.green, marginTop:4 }}>{fmt.money(paidTotal)}</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:11, color:T.text.muted }}>총 수익</div>
            <div style={{ fontSize:14, fontWeight:600, color:T.accent.blue, marginTop:4 }}>{fmt.money(pendingTotal+paidTotal)}</div>
          </div>
        </div>
      </div>

      {/* 정산 내역 */}
      <div style={{ fontSize:15, fontWeight:600, marginBottom:12 }}>정산 내역</div>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {MOCK_SETTLEMENTS.map(s => (
          <div key={s.id} style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:10, padding:"14px 16px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:20 }}>{CAT_ICONS[s.category]||"🔧"}</span>
              <div>
                <div style={{ fontSize:13, fontWeight:500 }}>{CATEGORIES[s.category]}</div>
                <div style={{ fontSize:11, color:T.text.muted, marginTop:2 }}>총액 {fmt.money(s.total)} · 수수료 {fmt.money(s.fee)}</div>
              </div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:14, fontWeight:600 }}>{fmt.money(s.payout)}</div>
              <span style={{ display:"inline-block", marginTop:4, padding:"2px 8px", borderRadius:4, fontSize:10, fontWeight:600, background:s.status==="PENDING"?"#7C2D12":"#14532D", color:s.status==="PENDING"?"#FB923C":"#4ADE80" }}>{s.status==="PENDING"?"대기":"지급완료"}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
