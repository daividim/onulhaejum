import React from 'react';
import { T } from '../lib/supabase';

const menu = [
  { id:"dashboard", icon:"📊", label:"대시보드" },
  { id:"requests", icon:"📋", label:"요청 관리" },
  { id:"experts", icon:"👷", label:"전문가 관리" },
  { id:"settlements", icon:"💰", label:"정산 관리" },
  { id:"statistics", icon:"📈", label:"통계" },
  { id:"settings", icon:"⚙️", label:"설정" },
];

export default function Sidebar({ page, onNav, collapsed, onToggle }) {
  return (
    <aside style={{ width: collapsed?64:220, minHeight:"100vh", background:T.bg.secondary, borderRight:`1px solid ${T.border.default}`, display:"flex", flexDirection:"column", transition:"width 0.2s", overflow:"hidden", flexShrink:0 }}>
      <div onClick={onToggle} style={{ padding:collapsed?"20px 14px":"20px 18px", borderBottom:`1px solid ${T.border.default}`, display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
        <span style={{ fontSize:22 }}>🛠️</span>
        {!collapsed && <span style={{ fontSize:15, fontWeight:700, color:T.text.primary }}>오늘해줌</span>}
      </div>
      <nav style={{ flex:1, padding:"12px 8px", display:"flex", flexDirection:"column", gap:2 }}>
        {menu.map(m => {
          const a = page===m.id;
          return (
            <div key={m.id} onClick={()=>onNav(m.id)} style={{ display:"flex", alignItems:"center", gap:10, padding:collapsed?"10px 14px":"10px 14px", borderRadius:8, cursor:"pointer", background:a?`${T.accent.blue}15`:"transparent", color:a?T.accent.blue:T.text.secondary, transition:"all 0.15s" }}>
              <span style={{ fontSize:17 }}>{m.icon}</span>
              {!collapsed && <span style={{ fontSize:13, fontWeight:a?600:400 }}>{m.label}</span>}
            </div>
          );
        })}
      </nav>
      {!collapsed && <div style={{ padding:"16px 18px", borderTop:`1px solid ${T.border.default}`, fontSize:11, color:T.text.muted }}>오늘해줌 Admin v2.0</div>}
    </aside>
  );
}
