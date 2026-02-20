import React from 'react';
import { T } from '../lib/supabase';

export default function KPIBox({ icon, label, value, sub, color }) {
  return (
    <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:"22px 24px", flex:1, minWidth:180, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:-20, right:-10, fontSize:80, opacity:0.04, color }}>{icon}</div>
      <div style={{ fontSize:13, color:T.text.secondary, marginBottom:8, fontWeight:500 }}>{label}</div>
      <div style={{ fontSize:28, fontWeight:700, color:T.text.primary, letterSpacing:-1 }}>{value}</div>
      {sub && <div style={{ fontSize:12, color, marginTop:6, fontWeight:500 }}>{sub}</div>}
    </div>
  );
}
