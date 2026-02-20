import React, { useState } from 'react';
import { T, STATUS, PAY_STATUS, CATEGORIES, fmt, MOCK_PROFILES } from '../lib/supabase';
import ChatBox from './ChatBox';

const Badge = ({ type, map }) => { const c=map[type]||{bg:"#374151",text:"#9CA3AF",label:type}; return <span style={{ display:"inline-block",padding:"3px 10px",borderRadius:6,fontSize:12,fontWeight:600,background:c.bg,color:c.text }}>{c.label}</span>; };
const Info = ({label,value}) => <div style={{ background:T.bg.tertiary,padding:"10px 14px",borderRadius:8 }}><div style={{ fontSize:11,color:T.text.muted,marginBottom:4 }}>{label}</div><div style={{ fontSize:13,color:T.text.primary,fontWeight:500 }}>{value}</div></div>;
const Btn = ({children,onClick,variant="primary",disabled}) => {
  const v={primary:{bg:T.accent.blue,c:"#fff"},success:{bg:T.accent.green,c:"#fff"},danger:{bg:T.accent.red,c:"#fff"},warning:{bg:T.accent.orange,c:"#fff"},secondary:{bg:"transparent",c:T.text.secondary,border:`1px solid ${T.border.light}`}}[variant];
  return <button onClick={onClick} disabled={disabled} style={{ padding:"7px 16px",borderRadius:8,border:v.border||"none",background:disabled?"#2A3448":v.bg,color:disabled?"#5A6478":v.c,fontSize:12,fontWeight:600,cursor:disabled?"not-allowed":"pointer" }}>{children}</button>;
};

export default function RequestDetailDrawer({ request, onClose, onUpdate }) {
  const [tab, setTab] = useState("info");
  if (!request) return null;
  const r = request;
  const experts = MOCK_PROFILES.filter(p=>p.role==="expert"&&p.is_approved);
  const nextStatus = { REQUESTED:"CONSULTING", CONSULTING:"ASSIGNED", ASSIGNED:"IN_PROGRESS", IN_PROGRESS:"COMPLETED" };

  return (
    <>
      <div onClick={onClose} style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",zIndex:999 }} />
      <div style={{ position:"fixed",top:0,right:0,width:540,height:"100vh",background:T.bg.drawer,borderLeft:`1px solid ${T.border.default}`,zIndex:1000,display:"flex",flexDirection:"column",boxShadow:"-10px 0 40px rgba(0,0,0,0.3)" }}>
        {/* Header */}
        <div style={{ padding:"16px 24px",borderBottom:`1px solid ${T.border.default}`,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <span style={{ fontFamily:"monospace",fontSize:12,color:T.text.muted }}>{r.id}</span>
            <Badge type={r.status} map={STATUS} />
          </div>
          <button onClick={onClose} style={{ background:"none",border:"none",color:T.text.secondary,fontSize:20,cursor:"pointer" }}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex",gap:2,padding:"12px 24px",background:T.bg.tertiary }}>
          {[{id:"info",label:"정보"},{id:"manage",label:"관리"},{id:"chat",label:"채팅"}].map(t => (
            <button key={t.id} onClick={()=>setTab(t.id)} style={{ padding:"6px 14px",borderRadius:6,border:"none",background:tab===t.id?T.accent.blue:"transparent",color:tab===t.id?"#fff":T.text.secondary,fontSize:12,fontWeight:500,cursor:"pointer" }}>{t.label}</button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex:1,overflowY:"auto",padding:24 }}>
          {tab==="info" && (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                <Info label="카테고리" value={CATEGORIES[r.category]} />
                <Info label="고객" value={r.customer_name} />
                <Info label="연락처" value={r.customer_phone} />
                <Info label="전문가" value={r.expert_name||"미배정"} />
                <Info label="결제" value={PAY_STATUS[r.payment_status]?.label} />
                <Info label="금액" value={fmt.money(r.price)} />
              </div>
              <div style={{ background:T.bg.tertiary,padding:"10px 14px",borderRadius:8 }}>
                <div style={{ fontSize:11,color:T.text.muted,marginBottom:4 }}>설명</div>
                <div style={{ fontSize:13,color:T.text.primary,lineHeight:1.5 }}>{r.description}</div>
              </div>
              <div style={{ background:T.bg.tertiary,padding:"10px 14px",borderRadius:8 }}>
                <div style={{ fontSize:11,color:T.text.muted,marginBottom:4 }}>주소</div>
                <div style={{ fontSize:13,color:T.text.primary }}>{r.address}</div>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                <Info label="접수일" value={fmt.date(r.created_at)} />
                <Info label="수정일" value={fmt.date(r.updated_at)} />
              </div>
            </div>
          )}

          {tab==="manage" && (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              {/* 상태 변경 */}
              <div style={{ background:T.bg.card,border:`1px solid ${T.border.default}`,borderRadius:12,padding:16 }}>
                <div style={{ fontSize:14,fontWeight:600,color:T.text.primary,marginBottom:12 }}>상태 변경</div>
                <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
                  {Object.entries(STATUS).map(([k,v]) => (
                    <Btn key={k} variant={r.status===k?"primary":"secondary"} onClick={()=>onUpdate({...r,status:k})} disabled={r.status===k}>{v.label}</Btn>
                  ))}
                </div>
                {nextStatus[r.status] && (
                  <div style={{ marginTop:12 }}>
                    <Btn variant="success" onClick={()=>onUpdate({...r,status:nextStatus[r.status]})}>→ {STATUS[nextStatus[r.status]].label} 으로 진행</Btn>
                  </div>
                )}
              </div>

              {/* 전문가 배정 */}
              <div style={{ background:T.bg.card,border:`1px solid ${T.border.default}`,borderRadius:12,padding:16 }}>
                <div style={{ fontSize:14,fontWeight:600,color:T.text.primary,marginBottom:12 }}>전문가 배정</div>
                <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
                  {experts.map(e => (
                    <div key={e.id} onClick={()=>onUpdate({...r,expert_id:e.id,expert_name:e.name,status:r.status==="REQUESTED"||r.status==="CONSULTING"?"ASSIGNED":r.status})} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 14px",borderRadius:8,background:r.expert_id===e.id?`${T.accent.blue}15`:T.bg.tertiary,border:`1px solid ${r.expert_id===e.id?T.accent.blue:T.border.default}`,cursor:"pointer" }}>
                      <div>
                        <div style={{ fontSize:13,fontWeight:500,color:T.text.primary }}>{e.name}</div>
                        <div style={{ fontSize:11,color:T.text.muted }}>{e.specialties.map(s=>CATEGORIES[s]).join(", ")} · ★{e.rating_avg}</div>
                      </div>
                      {r.expert_id===e.id && <span style={{ fontSize:12,color:T.accent.blue,fontWeight:600 }}>배정됨</span>}
                    </div>
                  ))}
                </div>
              </div>

              {/* 결제 */}
              <div style={{ background:T.bg.card,border:`1px solid ${T.border.default}`,borderRadius:12,padding:16 }}>
                <div style={{ fontSize:14,fontWeight:600,color:T.text.primary,marginBottom:12 }}>결제 관리</div>
                <div style={{ display:"flex",gap:8 }}>
                  <Btn variant={r.payment_status==="PAID"?"success":"secondary"} onClick={()=>onUpdate({...r,payment_status:"PAID"})}>결제 확인</Btn>
                  <Btn variant="warning" onClick={()=>onUpdate({...r,payment_status:"REFUNDED"})}>환불</Btn>
                </div>
              </div>
            </div>
          )}

          {tab==="chat" && <ChatBox requestId={r.id} />}
        </div>
      </div>
    </>
  );
}
