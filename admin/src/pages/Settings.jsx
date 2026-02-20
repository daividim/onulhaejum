import React, { useState } from 'react';
import Header from '../components/Header';
import { T } from '../lib/supabase';

const Field = ({label,value,onChange,type="text"}) => (
  <div style={{ marginBottom:16 }}>
    <label style={{ fontSize:13,fontWeight:500,color:T.text.secondary,display:"block",marginBottom:6 }}>{label}</label>
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} style={{ width:"100%",background:T.bg.tertiary,color:T.text.primary,border:`1px solid ${T.border.default}`,borderRadius:8,padding:"10px 14px",fontSize:13,outline:"none",boxSizing:"border-box" }} />
  </div>
);

const Toggle = ({label,desc,on,onChange}) => (
  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",background:T.bg.tertiary,padding:"12px 16px",borderRadius:8,marginBottom:6 }}>
    <div><div style={{ fontSize:13,fontWeight:500 }}>{label}</div>{desc && <div style={{ fontSize:11,color:T.text.muted,marginTop:2 }}>{desc}</div>}</div>
    <div onClick={()=>onChange(!on)} style={{ width:44,height:24,borderRadius:12,background:on?T.accent.blue:T.border.default,padding:2,cursor:"pointer",transition:"background 0.2s" }}>
      <div style={{ width:20,height:20,borderRadius:"50%",background:"#fff",transform:on?"translateX(20px)":"translateX(0)",transition:"transform 0.2s" }}/>
    </div>
  </div>
);

export default function Settings() {
  const [fee, setFee] = useState("20");
  const [bizName, setBizName] = useState("오늘해줌");
  const [bizPhone, setBizPhone] = useState("051-123-4567");
  const [notifs, setNotifs] = useState({ request:true, chat:true, status:true, review:false, settlement:true });
  const [saved, setSaved] = useState(false);

  const save = () => { setSaved(true); setTimeout(()=>setSaved(false), 2000); };

  return (
    <div>
      <Header title="설정" subtitle="플랫폼 운영 설정">
        <button onClick={save} style={{ padding:"8px 20px",borderRadius:8,border:"none",background:saved?T.accent.green:T.accent.blue,color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",transition:"background 0.2s" }}>{saved?"✓ 저장됨":"저장"}</button>
      </Header>
      <div style={{ padding:24, display:"flex", flexDirection:"column", gap:24, maxWidth:640 }}>
        {/* 기본 정보 */}
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20 }}>
          <div style={{ fontSize:14,fontWeight:600,marginBottom:16,display:"flex",alignItems:"center",gap:8 }}><span style={{color:T.accent.blue}}>●</span> 기본 정보</div>
          <Field label="서비스명" value={bizName} onChange={setBizName} />
          <Field label="대표 전화번호" value={bizPhone} onChange={setBizPhone} />
        </div>

        {/* 수수료 */}
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20 }}>
          <div style={{ fontSize:14,fontWeight:600,marginBottom:16,display:"flex",alignItems:"center",gap:8 }}><span style={{color:T.accent.orange}}>●</span> 수수료 설정</div>
          <Field label="수수료율 (%)" value={fee} onChange={setFee} type="number" />
          <div style={{ fontSize:12, color:T.text.muted }}>전문가 정산 시 총 금액에서 {fee}%를 차감합니다.</div>
        </div>

        {/* 알림 */}
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20 }}>
          <div style={{ fontSize:14,fontWeight:600,marginBottom:16,display:"flex",alignItems:"center",gap:8 }}><span style={{color:T.accent.green}}>●</span> 알림 설정</div>
          <Toggle label="새 요청 접수" desc="고객이 새 요청을 접수할 때" on={notifs.request} onChange={v=>setNotifs(p=>({...p,request:v}))} />
          <Toggle label="채팅 메시지" desc="새 메시지가 도착할 때" on={notifs.chat} onChange={v=>setNotifs(p=>({...p,chat:v}))} />
          <Toggle label="상태 변경" desc="요청 상태가 변경될 때" on={notifs.status} onChange={v=>setNotifs(p=>({...p,status:v}))} />
          <Toggle label="리뷰 작성" desc="고객이 리뷰를 작성할 때" on={notifs.review} onChange={v=>setNotifs(p=>({...p,review:v}))} />
          <Toggle label="정산 알림" desc="정산 요청/완료 시" on={notifs.settlement} onChange={v=>setNotifs(p=>({...p,settlement:v}))} />
        </div>
      </div>
    </div>
  );
}
