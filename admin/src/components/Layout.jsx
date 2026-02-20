import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { T } from '../lib/supabase';

export default function Layout({ children, page, onNav }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div style={{ display:"flex", minHeight:"100vh", background:T.bg.primary }}>
      <Sidebar page={page} onNav={onNav} collapsed={collapsed} onToggle={()=>setCollapsed(!collapsed)} />
      <main style={{ flex:1, overflowY:"auto", maxHeight:"100vh" }}>{children}</main>
    </div>
  );
}
