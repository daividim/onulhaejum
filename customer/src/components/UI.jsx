import React from 'react';
import { T, STATUS } from '../lib/theme';

// ── Bottom Navigation ──
export function BottomNav({ active, onChange }) {
  const items = [
    { id:"home", icon:"🏠", label:"홈" },
    { id:"requests", icon:"📋", label:"내 요청" },
    { id:"profile", icon:"👤", label:"내 정보" },
  ];
  return (
    <nav style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480, background:T.bg.secondary, borderTop:`1px solid ${T.border.default}`, display:"flex", zIndex:100 }}>
      {items.map(item => (
        <div key={item.id} onClick={()=>onChange(item.id)} style={{ flex:1, padding:"10px 0", textAlign:"center", cursor:"pointer" }}>
          <div style={{ fontSize:20 }}>{item.icon}</div>
          <div style={{ fontSize:10, marginTop:2, color:active===item.id?T.accent.blue:T.text.muted, fontWeight:active===item.id?600:400 }}>{item.label}</div>
        </div>
      ))}
    </nav>
  );
}

// ── Status Badge ──
export function StatusBadge({ status }) {
  const s = STATUS[status] || { bg:"#374151", text:"#9CA3AF", label:status };
  return <span style={{ display:"inline-block", padding:"4px 10px", borderRadius:6, fontSize:11, fontWeight:600, background:s.bg, color:s.text }}>{s.label}</span>;
}

// ── Status Timeline ──
export function StatusTimeline({ current }) {
  const steps = ["REQUESTED","CONSULTING","ASSIGNED","IN_PROGRESS","COMPLETED"];
  const ci = steps.indexOf(current);
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
      {steps.map((st, i) => {
        const active = i <= ci;
        const isCur = st === current;
        const s = STATUS[st];
        return (
          <div key={st} style={{ display:"flex", alignItems:"flex-start", gap:12 }}>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
              <div style={{ width:26, height:26, borderRadius:"50%", background:active?s.bg:T.bg.tertiary, border:`2px solid ${active?s.text:T.border.default}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>
                {active ? "✓" : i+1}
              </div>
              {i < steps.length-1 && <div style={{ width:2, height:24, background:active?s.text+"40":T.border.default }} />}
            </div>
            <div style={{ paddingTop:3 }}>
              <div style={{ fontSize:13, color:active?T.text.primary:T.text.muted, fontWeight:isCur?600:400 }}>{s.icon} {s.label}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Star Rating ──
export function StarRating({ rating, size=18, interactive=false, onChange }) {
  return (
    <div style={{ display:"flex", gap:2 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} onClick={()=>interactive&&onChange&&onChange(i)} style={{ fontSize:size, color:i<=Math.round(rating)?"#F59E0B":"#374151", cursor:interactive?"pointer":"default" }}>★</span>
      ))}
    </div>
  );
}

// ── Page Header ──
export function PageHeader({ title, onBack }) {
  return (
    <div style={{ padding:"14px 20px", borderBottom:`1px solid ${T.border.default}`, background:T.bg.secondary, display:"flex", alignItems:"center", gap:12 }}>
      {onBack && <span onClick={onBack} style={{ fontSize:18, cursor:"pointer", color:T.text.secondary }}>←</span>}
      <span style={{ fontSize:16, fontWeight:700 }}>{title}</span>
    </div>
  );
}
