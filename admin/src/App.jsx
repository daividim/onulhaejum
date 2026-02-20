import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Requests from './pages/Requests';
import Experts from './pages/Experts';
import Settlements from './pages/Settlements';
import Statistics from './pages/Statistics';
import Settings from './pages/Settings';
import { T, MOCK_REQUESTS } from './lib/supabase';

// ── Login Screen ──
function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@onulhaejum.com");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const handle = (e) => {
    e.preventDefault();
    if (!email || !pw) { setErr("이메일과 비밀번호를 입력하세요"); return; }
    // Mock login (Supabase 연동 시 auth.signIn 사용)
    onLogin();
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:T.bg.primary }}>
      <form onSubmit={handle} style={{ width:380, background:T.bg.secondary, borderRadius:16, border:`1px solid ${T.border.default}`, padding:40 }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontSize:48, marginBottom:8 }}>🛠️</div>
          <h1 style={{ fontSize:22, fontWeight:700, color:T.text.primary }}>오늘해줌 Admin</h1>
          <p style={{ fontSize:13, color:T.text.muted, marginTop:6 }}>관리자 로그인</p>
        </div>
        <div style={{ marginBottom:16 }}>
          <label style={{ fontSize:12, color:T.text.secondary, display:"block", marginBottom:6 }}>이메일</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} style={{ width:"100%", background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"10px 14px", fontSize:13, outline:"none", boxSizing:"border-box" }} />
        </div>
        <div style={{ marginBottom:20 }}>
          <label style={{ fontSize:12, color:T.text.secondary, display:"block", marginBottom:6 }}>비밀번호</label>
          <input type="password" value={pw} onChange={e=>setPw(e.target.value)} style={{ width:"100%", background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"10px 14px", fontSize:13, outline:"none", boxSizing:"border-box" }} />
        </div>
        {err && <div style={{ color:T.accent.red, fontSize:12, marginBottom:12 }}>{err}</div>}
        <button type="submit" style={{ width:"100%", padding:"12px", borderRadius:8, border:"none", background:T.accent.blue, color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer" }}>로그인</button>
      </form>
    </div>
  );
}

// ── App ──
export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [requests, setRequests] = useState(MOCK_REQUESTS);

  if (!loggedIn) return <Login onLogin={()=>setLoggedIn(true)} />;

  const handleUpdate = (updated) => {
    setRequests(prev => prev.map(r => r.id===updated.id ? updated : r));
  };

  const renderPage = () => {
    switch(page) {
      case "dashboard":   return <Dashboard requests={requests} onSelectRequest={(r)=>{setPage("requests")}} />;
      case "requests":    return <Requests requests={requests} onUpdate={handleUpdate} />;
      case "experts":     return <Experts />;
      case "settlements": return <Settlements />;
      case "statistics":  return <Statistics requests={requests} />;
      case "settings":    return <Settings />;
      default:            return <Dashboard requests={requests} />;
    }
  };

  return (
    <Layout page={page} onNav={setPage}>
      {renderPage()}
    </Layout>
  );
}
