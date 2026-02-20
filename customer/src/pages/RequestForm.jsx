import React, { useState } from 'react';
import { T } from '../lib/theme';
import { PageHeader } from '../components/UI';

export default function RequestForm({ category, onBack, onSubmit }) {
  const [desc, setDesc] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    if (!desc || !address) return alert("설명과 주소를 입력해주세요");
    setLoading(true);
    setTimeout(() => { onSubmit({ category:category.id, description:desc, address, scheduled_date:date }); setLoading(false); }, 800);
  };

  return (
    <div>
      <PageHeader title={`${category.icon} ${category.label} 요청`} onBack={onBack} />
      <div style={{ padding:20, display:"flex", flexDirection:"column", gap:18 }}>
        {/* 카테고리 표시 */}
        <div style={{ background:T.bg.card, border:`1px solid ${T.border.default}`, borderRadius:12, padding:16, display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:32 }}>{category.icon}</span>
          <div>
            <div style={{ fontSize:15, fontWeight:600 }}>{category.label}</div>
            <div style={{ fontSize:12, color:T.text.muted }}>{category.desc}</div>
          </div>
        </div>

        {/* 설명 */}
        <div>
          <label style={{ fontSize:13, fontWeight:600, display:"block", marginBottom:6 }}>상세 설명 <span style={{color:T.accent.red}}>*</span></label>
          <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="어떤 작업이 필요한지 자세히 설명해주세요" rows={4} style={{ width:"100%", background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:10, padding:"12px 14px", fontSize:14, outline:"none", resize:"none", boxSizing:"border-box" }} />
        </div>

        {/* 주소 */}
        <div>
          <label style={{ fontSize:13, fontWeight:600, display:"block", marginBottom:6 }}>주소 <span style={{color:T.accent.red}}>*</span></label>
          <input value={address} onChange={e=>setAddress(e.target.value)} placeholder="작업 장소 주소를 입력해주세요" style={{ width:"100%", background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:10, padding:"12px 14px", fontSize:14, outline:"none", boxSizing:"border-box" }} />
        </div>

        {/* 희망 날짜 */}
        <div>
          <label style={{ fontSize:13, fontWeight:600, display:"block", marginBottom:6 }}>희망 날짜 (선택)</label>
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{ width:"100%", background:T.bg.tertiary, color:T.text.primary, border:`1px solid ${T.border.default}`, borderRadius:10, padding:"12px 14px", fontSize:14, outline:"none", boxSizing:"border-box", colorScheme:"dark" }} />
        </div>

        {/* 사진 첨부 */}
        <div>
          <label style={{ fontSize:13, fontWeight:600, display:"block", marginBottom:6 }}>사진 첨부 (선택)</label>
          <div style={{ background:T.bg.tertiary, border:`1px solid ${T.border.default}`, borderRadius:10, padding:24, textAlign:"center", cursor:"pointer" }}>
            <div style={{ fontSize:28, opacity:0.4 }}>📷</div>
            <div style={{ fontSize:12, color:T.text.muted, marginTop:6 }}>탭하여 사진 추가</div>
          </div>
        </div>

        {/* 제출 */}
        <button onClick={handleSubmit} disabled={loading} style={{ width:"100%", padding:"14px", borderRadius:12, border:"none", background:loading?"#2A3448":T.accent.blue, color:loading?"#5A6478":"#fff", fontSize:15, fontWeight:600, cursor:loading?"not-allowed":"pointer", marginTop:8 }}>
          {loading ? "접수 중..." : "요청 접수하기"}
        </button>
      </div>
    </div>
  );
}
