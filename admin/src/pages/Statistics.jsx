import React from 'react';
import Header from '../components/Header';
import KPIBox from '../components/KPIBox';
import { T, CATEGORIES, fmt } from '../lib/supabase';
import { LineChart, BarChart, PieChart } from '../components/Charts';

export default function Statistics({ requests }) {
  const completed = requests.filter(r=>r.status==="COMPLETED");
  const totalRev = completed.reduce((s,r)=>s+(r.price||0),0);
  const avgPrice = completed.length ? Math.round(totalRev/completed.length) : 0;
  const convRate = requests.length ? Math.round(completed.length/requests.length*100) : 0;

  // 일별 접수 (최근 7일)
  const dailyData = [];
  for(let i=6;i>=0;i--) {
    const d=new Date(); d.setDate(d.getDate()-i);
    const ds=d.toDateString();
    const cnt=requests.filter(r=>new Date(r.created_at).toDateString()===ds).length;
    dailyData.push({ label:`${d.getMonth()+1}/${d.getDate()}`, value:cnt });
  }

  // 일별 매출
  const revData = [];
  for(let i=6;i>=0;i--) {
    const d=new Date(); d.setDate(d.getDate()-i);
    const ds=d.toDateString();
    const amt=completed.filter(r=>new Date(r.updated_at).toDateString()===ds).reduce((s,r)=>s+(r.price||0),0);
    revData.push({ label:`${d.getMonth()+1}/${d.getDate()}`, value:amt });
  }

  // 카테고리별
  const catData = Object.entries(CATEGORIES).map(([k,v])=>({ label:v, value:completed.filter(r=>r.category===k).reduce((s,r)=>s+(r.price||0),0) })).filter(d=>d.value>0);
  const catCountData = Object.entries(CATEGORIES).map(([k,v])=>({ label:v, value:requests.filter(r=>r.category===k).length })).filter(d=>d.value>0);

  return (
    <div>
      <Header title="통계" subtitle="운영 현황 분석" />
      <div style={{ padding:24, display:"flex", flexDirection:"column", gap:24 }}>
        <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
          <KPIBox icon="💰" label="총 매출" value={fmt.money(totalRev)} color={T.accent.green} />
          <KPIBox icon="📊" label="평균 단가" value={fmt.money(avgPrice)} color={T.accent.blue} />
          <KPIBox icon="📈" label="전환율" value={`${convRate}%`} sub="접수→완료" color={T.accent.purple} />
          <KPIBox icon="✅" label="완료 건수" value={completed.length} sub="건" color={T.accent.green} />
        </div>

        <div style={{ display:"flex", gap:20, flexWrap:"wrap" }}>
          <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, flex:1, minWidth:400 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>일별 접수 추이 (7일)</div>
            <BarChart data={dailyData} width={460} height={200} />
          </div>
          <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, flex:1, minWidth:400 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>일별 매출 추이 (7일)</div>
            <LineChart data={revData} width={460} height={200} />
          </div>
        </div>

        <div style={{ display:"flex", gap:20, flexWrap:"wrap" }}>
          <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, flex:1, minWidth:300 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>카테고리별 요청</div>
            <PieChart data={catCountData} />
          </div>
          <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20, flex:1, minWidth:300 }}>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>카테고리별 매출</div>
            {catData.map((d,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
                <span style={{ fontSize:13, width:60, color:T.text.secondary }}>{d.label}</span>
                <div style={{ flex:1, height:20, background:T.bg.tertiary, borderRadius:4, overflow:"hidden" }}>
                  <div style={{ width:`${totalRev?(d.value/totalRev*100):0}%`, height:"100%", background:["#3B82F6","#10B981","#F59E0B","#EF4444","#8B5CF6","#EC4899"][i%6], borderRadius:4 }} />
                </div>
                <span style={{ fontSize:12, color:T.text.primary, fontWeight:500, width:100, textAlign:"right" }}>{fmt.money(d.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
