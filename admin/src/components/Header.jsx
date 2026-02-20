import React from 'react';
import { T } from '../lib/supabase';

export default function Header({ title, subtitle, children }) {
  return (
    <header style={{ padding:"18px 28px", borderBottom:`1px solid ${T.border.default}`, display:"flex", justifyContent:"space-between", alignItems:"center", background:T.bg.secondary }}>
      <div>
        <h1 style={{ fontSize:20, fontWeight:700, color:T.text.primary, margin:0 }}>{title}</h1>
        {subtitle && <p style={{ fontSize:12, color:T.text.muted, marginTop:4 }}>{subtitle}</p>}
      </div>
      {children && <div style={{ display:"flex", gap:12, alignItems:"center" }}>{children}</div>}
    </header>
  );
}
