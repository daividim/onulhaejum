import React from 'react';
import Header from '../components/Header';
import KPIBox from '../components/KPIBox';
import RequestTable from '../components/RequestTable';
import { T, STATUS, CATEGORIES, fmt } from '../lib/supabase';
import { PieChart } from '../components/Charts';

export default function Dashboard({ requests, onSelectRequest }) {
  const today = requests.filter(r => new Date(r.created_at).toDateString() === new Date().toDateString());
  const inProg = requests.filter(r => ["CONSULTING","ASSIGNED","IN_PROGRESS"].includes(r.status));
  const completed = requests.filter(r => r.status === "COMPLETED");
  const todayRev = completed.filter(r => new Date(r.updated_at).toDateString() === new Date().toDateString()).reduce((s,r) => s + (r.price||0), 0);

  const catData = Object.entries(CATEGORIES).map(([k,v]) => ({ label:v, value:requests.filter(r=>r.category===k).length })).filter(d=>d.value>0);

  return (
    <div>
      <Header title="대시보드" subtitle={`${fmt.dateOnly(new Date().toISOString())} 기준`} />
      <div style={{ padding:24, display:"flex", flexDirection:"column", gap:24 }}>
        <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
          <KPIBox icon="📥" label="오늘 접수" value={today.length} sub={`전체 ${requests.length}건`} color={T.accent.blue} />
          <KPIBox icon="🔄" label="진행 중" value={inProg.length} color={T.accent.purple} />
          <KPIBox icon="✅" label="완료" value={completed.length} sub={`완료율 ${requests.length?Math.round(completed.length/requests.length*100):0}%`} color={T.accent.green} />
          <KPIBox icon="💰" label="오늘 매출" value={fmt.money(todayRev)} color={T.accent.orange} />
        </div>

        <div style={{ display:"flex", gap:20, flexWrap:"wrap" }}>
          {/* 카테고리 분포 */}
          <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, flex:1, minWidth:300 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>카테고리별 현황</div>
            <PieChart data={catData} />
          </div>

          {/* 상태별 요약 */}
          <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, flex:1, minWidth:280 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>상태별 현황</div>
            {Object.entries(STATUS).map(([k,v]) => {
              const cnt = requests.filter(r=>r.status===k).length;
              const pct = requests.length ? (cnt/requests.length*100) : 0;
              return (
                <div key={k} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
                  <span style={{ fontSize:12, color:v.text, width:60 }}>{v.label}</span>
                  <div style={{ flex:1, height:18, background:T.bg.tertiary, borderRadius:4, overflow:"hidden" }}>
                    <div style={{ width:`${pct}%`, height:"100%", background:v.text, borderRadius:4, opacity:0.7, transition:"width 0.3s" }} />
                  </div>
                  <span style={{ fontSize:12, color:T.text.muted, width:60, textAlign:"right" }}>{cnt}건 ({Math.round(pct)}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 최근 요청 */}
        <div>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:12 }}>최근 요청</div>
          <RequestTable requests={requests.slice(0,10)} onSelect={onSelectRequest} />
        </div>
      </div>
    </div>
  );
}
