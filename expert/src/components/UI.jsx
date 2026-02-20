import React from 'react';
import { T, STATUS } from '../lib/theme';

export function BottomNav({ active, onChange }) {
  const items = [
    { id:"jobs", icon:"📋", label:"내 작업" },
    { id:"settlement", icon:"💰", label:"정산" },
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

export function StatusBadge({ status }) {
  const s = STATUS[status] || { bg:"#374151", text:"#9CA3AF", label:status };
  return <span style={{ display:"inline-block", padding:"4px 10px", borderRadius:6, fontSize:11, fontWeight:600, background:s.bg, color:s.text }}>{s.label}</span>;
}

export function PageHeader({ title, onBack }) {
  return (
    <div style={{ padding:"14px 20px", borderBottom:`1px solid ${T.border.default}`, background:T.bg.secondary, display:"flex", alignItems:"center", gap:12 }}>
      {onBack && <span onClick={onBack} style={{ fontSize:18, cursor:"pointer", color:T.text.secondary }}>←</span>}
      <span style={{ fontSize:16, fontWeight:700 }}>{title}</span>
    </div>
  );
}
