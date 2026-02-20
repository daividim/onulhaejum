import React, { useState } from 'react';
import { T } from './lib/theme';
import { BottomNav } from './components/UI';
import Home from './pages/Home';
import RequestForm from './pages/RequestForm';
import RequestList from './pages/RequestList';
import RequestDetail from './pages/RequestDetail';
import Profile from './pages/Profile';

export default function App() {
  const [page, setPage] = useState("home");
  const [subPage, setSubPage] = useState(null); // { type, data }

  const navigate = (p) => { setPage(p); setSubPage(null); };

  const renderPage = () => {
    // 서브 페이지 (카테고리 선택 → 접수폼, 요청 선택 → 상세)
    if (subPage?.type === "form") {
      return <RequestForm category={subPage.data} onBack={()=>setSubPage(null)} onSubmit={(data)=>{ alert("요청이 접수되었습니다!"); setSubPage(null); navigate("requests"); }} />;
    }
    if (subPage?.type === "detail") {
      return <RequestDetail request={subPage.data} onBack={()=>setSubPage(null)} />;
    }

    switch(page) {
      case "home":     return <Home onSelectCategory={(cat)=>setSubPage({type:"form",data:cat})} />;
      case "requests": return <RequestList onSelect={(r)=>setSubPage({type:"detail",data:r})} />;
      case "profile":  return <Profile />;
      default:         return <Home onSelectCategory={(cat)=>setSubPage({type:"form",data:cat})} />;
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:T.bg.primary, paddingBottom:60, maxWidth:480, margin:"0 auto" }}>
      {renderPage()}
      {!subPage && <BottomNav active={page} onChange={navigate} />}
    </div>
  );
}
