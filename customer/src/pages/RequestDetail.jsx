import React, { useState, useRef, useEffect } from 'react';
import { T, STATUS, CATEGORIES, MOCK_MESSAGES, fmt } from '../lib/theme';
import { PageHeader, StatusBadge, StatusTimeline, StarRating } from '../components/UI';

export default function RequestDetail({ request, onBack }) {
  const [tab, setTab] = useState("info");
  const r = request;
  const catMap = {}; CATEGORIES.forEach(c => catMap[c.id] = c);
  const cat = catMap[r.category] || { icon:"🔧", label:r.category };

  return (
    <div style={{ paddingBottom:70 }}>
      <PageHeader title="요청 상세" onBack={onBack} />

      {/* 상단 카드 */}
      <div style={{ padding:20 }}>
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:14, padding:20 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:28 }}>{cat.icon}</span>
              <div>
                <div style={{ fontSize:15, fontWeight:600 }}>{r.description}</div>
                <div style={{ fontSize:12, color:T.text.muted, marginTop:2 }}>{cat.label}</div>
              </div>
            </div>
            <StatusBadge status={r.status} />
          </div>
          {r.price && (
            <div style={{ background:T.bg.tertiary, borderRadius:8, padding:"10px 14px", display:"flex", justifyContent:"space-between" }}>
              <span style={{ fontSize:13, color:T.text.secondary }}>견적 금액</span>
              <span style={{ fontSize:18, fontWeight:700, color:T.accent.blue }}>{fmt.money(r.price)}</span>
            </div>
          )}
        </div>
      </div>

      {/* 탭 */}
      <div style={{ display:"flex", gap:2, padding:"0 20px", marginBottom:16 }}>
        {[{id:"info",label:"진행현황"},{id:"chat",label:"채팅"},{id:"review",label:"리뷰"}].map(t => (
          <button key={t.id} onClick={()=>setTab(t.id)} style={{ flex:1, padding:"8px", borderRadius:8, border:"none", background:tab===t.id?T.accent.blue:T.bg.tertiary, color:tab===t.id?"#fff":T.text.secondary, fontSize:13, fontWeight:500, cursor:"pointer" }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding:"0 20px" }}>
        {tab==="info" && <InfoTab request={r} />}
        {tab==="chat" && <ChatTab />}
        {tab==="review" && <ReviewTab request={r} />}
      </div>
    </div>
  );
}

// ── 정보 탭 ──
function InfoTab({ request }) {
  const r = request;
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:12, padding:16 }}>
        <div style={{ fontSize:14, fontWeight:600, color:T.accent.blue, marginBottom:12 }}>진행 상태</div>
        <StatusTimeline current={r.status} />
      </div>

      {r.expert_name && (
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:12, padding:16 }}>
          <div style={{ fontSize:14, fontWeight:600, color:T.accent.blue, marginBottom:12 }}>배정 전문가</div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:44, height:44, borderRadius:"50%", background:T.accent.orange, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:700 }}>{r.expert_name[0]}</div>
            <div>
              <div style={{ fontSize:14, fontWeight:600 }}>{r.expert_name}</div>
              <div style={{ display:"flex", alignItems:"center", gap:4, marginTop:2 }}>
                <StarRating rating={r.expert_rating} size={14} />
                <span style={{ fontSize:12, color:T.text.muted }}>{r.expert_rating}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:12, padding:16 }}>
        <div style={{ fontSize:14, fontWeight:600, color:T.accent.blue, marginBottom:12 }}>요청 정보</div>
        {[["주소", r.address],["접수일", fmt.date(r.created_at)]].map(([l,v]) => (
          <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${T.border.default}` }}>
            <span style={{ fontSize:13, color:T.text.muted }}>{l}</span>
            <span style={{ fontSize:13 }}>{v}</span>
          </div>
        ))}
      </div>

      {r.status !== "COMPLETED" && r.status !== "CANCELLED" && (
        <button style={{ width:"100%", padding:"12px", borderRadius:10, border:`1px solid ${T.accent.red}`, background:"transparent", color:T.accent.red, fontSize:13, fontWeight:600, cursor:"pointer" }}>요청 취소</button>
      )}
    </div>
  );
}

// ── 채팅 탭 ──
function ChatTab() {
  const [msgs, setMsgs] = useState(MOCK_MESSAGES);
  const [input, setInput] = useState("");
  const endRef = useRef(null);
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:"smooth"}); },[msgs]);

  const roleColor = { admin:"#3B82F6", customer:"#10B981", expert:"#F59E0B", system:"#5A6478" };
  const roleLabel = { admin:"관리자", customer:"나", expert:"전문가", system:"" };

  const send = () => {
    if(!input.trim()) return;
    setMsgs(p=>[...p,{ id:`m-new-${p.length}`, role:"customer", text:input.trim(), time:new Date().toISOString() }]);
    setInput("");
  };

  return (
    <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:12, overflow:"hidden", height:380, display:"flex", flexDirection:"column" }}>
      <div style={{ padding:"10px 14px", borderBottom:`1px solid ${T.border.default}`, display:"flex", alignItems:"center", gap:8, fontSize:13, fontWeight:600 }}>
        💬 채팅 <span style={{ width:8, height:8, borderRadius:"50%", background:T.accent.green, marginLeft:"auto" }} />
      </div>

      <div style={{ flex:1, overflowY:"auto", padding:12, display:"flex", flexDirection:"column", gap:8 }}>
        {msgs.map(m => {
          if(m.role==="system") return <div key={m.id} style={{ textAlign:"center", padding:"4px 0" }}><span style={{ fontSize:11, color:T.text.muted, background:T.bg.tertiary, padding:"3px 12px", borderRadius:10 }}>{m.text}</span></div>;
          const isMe = m.role==="customer";
          return (
            <div key={m.id} style={{ display:"flex", flexDirection:"column", alignItems:isMe?"flex-end":"flex-start" }}>
              <div style={{ fontSize:10, color:roleColor[m.role], fontWeight:600, marginBottom:2 }}>{roleLabel[m.role]}</div>
              <div style={{ maxWidth:"78%", padding:"8px 12px", borderRadius:isMe?"12px 12px 2px 12px":"12px 12px 12px 2px", background:isMe?"#1E3A5F":T.bg.tertiary, fontSize:13, lineHeight:1.5 }}>{m.text}</div>
              <div style={{ fontSize:9, color:T.text.muted, marginTop:2 }}>{fmt.date(m.time)}</div>
            </div>
          );
        })}
        <div ref={endRef}/>
      </div>

      <div style={{ padding:10, borderTop:`1px solid ${T.border.default}`, display:"flex", gap:8 }}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="메시지 입력..." style={{ flex:1, background:T.bg.tertiary, border:`1px solid ${T.border.default}`, borderRadius:8, padding:"8px 12px", color:T.text.primary, fontSize:13, outline:"none" }} />
        <button onClick={send} style={{ padding:"8px 16px", borderRadius:8, border:"none", background:T.accent.blue, color:"#fff", fontSize:12, fontWeight:600, cursor:"pointer" }}>전송</button>
      </div>
    </div>
  );
}

// ── 리뷰 탭 ──
function ReviewTab({ request }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (request.status !== "COMPLETED") {
    return <div style={{ textAlign:"center", padding:40, color:T.text.muted }}>작업 완료 후 리뷰를 작성할 수 있습니다</div>;
  }

  if (submitted) {
    return (
      <div style={{ textAlign:"center", padding:40 }}>
        <div style={{ fontSize:48, marginBottom:12 }}>🎉</div>
        <div style={{ fontSize:16, fontWeight:600 }}>리뷰가 등록되었습니다!</div>
        <div style={{ fontSize:13, color:T.text.muted, marginTop:8 }}>소중한 의견 감사합니다</div>
      </div>
    );
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:20, padding:10 }}>
      <div style={{ fontSize:16, fontWeight:600 }}>서비스는 어떠셨나요?</div>
      <StarRating rating={rating} size={36} interactive onChange={setRating} />
      <div style={{ fontSize:14, fontWeight:600, color:T.accent.orange }}>{rating} / 5</div>
      <textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="후기를 남겨주세요 (선택)" rows={3} style={{ width:"100%", background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:10, padding:"12px 14px", fontSize:14, outline:"none", resize:"none", boxSizing:"border-box" }} />
      <button onClick={()=>setSubmitted(true)} style={{ width:"100%", padding:"12px", borderRadius:10, border:"none", background:T.accent.blue, color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer" }}>리뷰 제출</button>
    </div>
  );
}
