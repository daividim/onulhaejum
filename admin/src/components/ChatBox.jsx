import React, { useState, useRef, useEffect } from 'react';
import { T, fmt, MOCK_MESSAGES } from '../lib/supabase';

const roleColor = { admin:"#3B82F6", customer:"#10B981", expert:"#F59E0B" };
const roleLabel = { admin:"관리자", customer:"고객", expert:"전문가" };

export default function ChatBox({ requestId }) {
  const [msgs, setMsgs] = useState(()=>MOCK_MESSAGES(requestId));
  const [input, setInput] = useState("");
  const endRef = useRef(null);
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:"smooth"}); },[msgs]);

  const send = () => {
    if(!input.trim()) return;
    setMsgs(p=>[...p,{ id:`m-new-${p.length}`, sender_role:"admin", message:input.trim(), created_at:new Date().toISOString() }]);
    setInput("");
  };

  return (
    <div style={{ display:"flex",flexDirection:"column",height:340,background:T.bg.primary,borderRadius:10,border:`1px solid ${T.border.default}`,overflow:"hidden" }}>
      <div style={{ padding:"10px 14px",borderBottom:`1px solid ${T.border.default}`,background:T.bg.tertiary,fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:8 }}>
        💬 실시간 채팅 <span style={{ width:8,height:8,borderRadius:"50%",background:"#10B981",marginLeft:"auto" }}/>
      </div>
      <div style={{ flex:1,overflowY:"auto",padding:14,display:"flex",flexDirection:"column",gap:10 }}>
        {msgs.map(m => {
          const isMe = m.sender_role==="admin";
          return (
            <div key={m.id} style={{ display:"flex",flexDirection:"column",alignItems:isMe?"flex-end":"flex-start" }}>
              <div style={{ fontSize:11,color:roleColor[m.sender_role],fontWeight:600,marginBottom:3 }}>{roleLabel[m.sender_role]}</div>
              <div style={{ maxWidth:"75%",padding:"8px 14px",borderRadius:isMe?"12px 12px 2px 12px":"12px 12px 12px 2px",background:isMe?"#1E3A5F":T.bg.tertiary,fontSize:13,lineHeight:1.5 }}>{m.message}</div>
              <div style={{ fontSize:10,color:T.text.muted,marginTop:3 }}>{fmt.date(m.created_at)}</div>
            </div>
          );
        })}
        <div ref={endRef}/>
      </div>
      <div style={{ padding:10,borderTop:`1px solid ${T.border.default}`,display:"flex",gap:8 }}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="메시지 입력..." style={{ flex:1,background:T.bg.tertiary,border:`1px solid ${T.border.default}`,borderRadius:8,padding:"8px 12px",color:T.text.primary,fontSize:13,outline:"none" }}/>
        <button onClick={send} style={{ padding:"8px 16px",borderRadius:8,border:"none",background:T.accent.blue,color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer" }}>전송</button>
      </div>
    </div>
  );
}
