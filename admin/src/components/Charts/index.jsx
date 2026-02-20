import React from 'react';
import { T, fmt } from '../../lib/supabase';

export function PieChart({ data, size=180 }) {
  const total=data.reduce((s,d)=>s+d.value,0); let cum=0;
  const colors=["#3B82F6","#10B981","#F59E0B","#EF4444","#8B5CF6","#EC4899"];
  return (
    <div style={{display:"flex",alignItems:"center",gap:20}}>
      <svg width={size} height={size}>
        {data.map((d,i)=>{ const angle=(d.value/total)*360; const sa=cum; cum+=angle; const r=size/2-10,cx=size/2,cy=size/2; const x1=cx+r*Math.cos(sa*Math.PI/180),y1=cy+r*Math.sin(sa*Math.PI/180),x2=cx+r*Math.cos((sa+angle)*Math.PI/180),y2=cy+r*Math.sin((sa+angle)*Math.PI/180); return <path key={i} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${angle>180?1:0},1 ${x2},${y2} Z`} fill={colors[i%colors.length]} stroke={T.bg.card} strokeWidth={2}/>; })}
      </svg>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {data.map((d,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:T.text.secondary}}><div style={{width:10,height:10,borderRadius:3,background:colors[i%colors.length]}}/>{d.label}<span style={{fontWeight:600,color:T.text.primary}}>{d.value}건</span></div>)}
      </div>
    </div>
  );
}

export function LineChart({ data, width=500, height=200 }) {
  if(!data.length) return null;
  const vals=data.map(d=>d.value); const max=Math.max(...vals)*1.2||1;
  const P={top:20,right:20,bottom:30,left:60}; const w=width-P.left-P.right; const h=height-P.top-P.bottom;
  const pts=data.map((d,i)=>({x:P.left+(i/(data.length-1||1))*w, y:P.top+h-(d.value/max)*h}));
  const pathD=pts.map((p,i)=>`${i===0?"M":"L"}${p.x},${p.y}`).join(" ");
  const areaD=`${pathD} L${pts[pts.length-1].x},${P.top+h} L${pts[0].x},${P.top+h} Z`;
  return (
    <svg width={width} height={height}>
      <defs><linearGradient id="aG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3"/><stop offset="100%" stopColor="#3B82F6" stopOpacity="0"/></linearGradient></defs>
      {[0,.25,.5,.75,1].map(pct=>{const y=P.top+h-pct*h;return<g key={pct}><line x1={P.left} y1={y} x2={width-P.right} y2={y} stroke={T.border.default} strokeDasharray="3,3"/><text x={P.left-8} y={y+4} fill={T.text.muted} fontSize={10} textAnchor="end">{fmt.money(Math.round(pct*max))}</text></g>;})}
      <path d={areaD} fill="url(#aG)"/><path d={pathD} fill="none" stroke="#3B82F6" strokeWidth={2.5} strokeLinecap="round"/>
      {pts.map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r={4} fill="#3B82F6" stroke={T.bg.card} strokeWidth={2}/><text x={p.x} y={P.top+h+18} fill={T.text.muted} fontSize={10} textAnchor="middle">{data[i].label}</text></g>)}
    </svg>
  );
}

export function BarChart({ data, width=500, height=200 }) {
  if(!data.length) return null;
  const max=Math.max(...data.map(d=>d.value))*1.2||1;
  const P={top:20,right:20,bottom:30,left:60}; const w=width-P.left-P.right; const h=height-P.top-P.bottom;
  const bw=Math.min(40,w/data.length-10);
  const colors=["#3B82F6","#10B981","#F59E0B","#EF4444","#8B5CF6","#EC4899"];
  return (
    <svg width={width} height={height}>
      {[0,.25,.5,.75,1].map(pct=>{const y=P.top+h-pct*h;return<g key={pct}><line x1={P.left} y1={y} x2={width-P.right} y2={y} stroke={T.border.default} strokeDasharray="3,3"/><text x={P.left-8} y={y+4} fill={T.text.muted} fontSize={10} textAnchor="end">{Math.round(pct*max)}</text></g>;})}
      {data.map((d,i)=>{const x=P.left+(i+0.5)*(w/data.length)-bw/2; const bH=(d.value/max)*h; return<g key={i}><rect x={x} y={P.top+h-bH} width={bw} height={bH} rx={4} fill={colors[i%colors.length]} opacity={0.85}/><text x={x+bw/2} y={P.top+h+18} fill={T.text.muted} fontSize={10} textAnchor="middle">{d.label}</text></g>;})}
    </svg>
  );
}
