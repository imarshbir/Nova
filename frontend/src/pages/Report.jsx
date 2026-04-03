import { useState, useEffect } from "react";
import { api } from "../utils/api";

const EMOTION_CONFIG = {
  joy:      { color: "#f59e0b", label: "Joy",      emoji: "😊" },
  sadness:  { color: "#6366f1", label: "Sadness",  emoji: "😔" },
  fear:     { color: "#8b5cf6", label: "Fear",     emoji: "😰" },
  anger:    { color: "#ef4444", label: "Anger",    emoji: "😤" },
  disgust:  { color: "#10b981", label: "Disgust",  emoji: "😣" },
  surprise: { color: "#3b82f6", label: "Surprise", emoji: "😲" },
  neutral:  { color: "#9ca3af", label: "Neutral",  emoji: "😐" },
  anxiety:  { color: "#a78bfa", label: "Anxiety",  emoji: "😟" },
};

const PRIORITY_COLOR = { HIGH: "#ef4444", MEDIUM: "#f59e0b", LOW: "#10b981" };
const PRIORITY_BG    = { HIGH: "#fef2f2", MEDIUM: "#fef9c3", LOW: "#f0fdf4" };

const HIGHLIGHT_COLOR = {
  LOCATION: { bg: "#dbeafe", text: "#1d4ed8", border: "#93c5fd" },
  TIME:     { bg: "#fef9c3", text: "#854d0e", border: "#fde047" },
  ACTION:   { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5" },
  PERSON:   { bg: "#f3e8ff", text: "#6b21a8", border: "#d8b4fe" },
  DIGITAL:  { bg: "#dcfce7", text: "#166534", border: "#86efac" },
  MEDICAL:  { bg: "#fce7f3", text: "#9d174d", border: "#f9a8d4" },
};

const MOCK = {
  session_title: "Conversation — Apr 1, 2026", message_count: 14, duration_minutes: 11,
  dominant_emotion: "fear", peak_score: 0.90,
  emotion_timeline: [
    { index: 0, emotion: "anxiety", score: 0.90, snippet: "hi i got abused in school" },
    { index: 1, emotion: "fear",    score: 0.82, snippet: "few boys tried to touch my face" },
    { index: 2, emotion: "sadness", score: 0.74, snippet: "no one was in that place" },
    { index: 3, emotion: "fear",    score: 0.79, snippet: "they tried to touch my legs and skirt" },
    { index: 4, emotion: "sadness", score: 0.68, snippet: "no one will trust me" },
    { index: 5, emotion: "anger",   score: 0.71, snippet: "yes i got pregnant because of them" },
  ],
  entities: [{ text: "school", type: "LOCATION" }, { text: "break period", type: "TIME" }],
  police_clues: [
    { type: "EVIDENCE",  priority: "HIGH",   matched_phrase: "school",   detail: "Schools have CCTV in corridors and entrances. Contact school administration for footage.", source_message: "so in school few boys tried to touch my face" },
    { type: "FORENSIC",  priority: "HIGH",   matched_phrase: "skirt",    detail: "Possible sexual assault. Do not wash clothing — contact a SARC for forensic examination.", source_message: "they also tried to touch my legs and skirt" },
    { type: "MEDICAL",   priority: "HIGH",   matched_phrase: "pregnant", detail: "Medical records can serve as evidence. Request full documentation.", source_message: "yes i got pregnant because of them" },
    { type: "WITNESS",   priority: "MEDIUM", matched_phrase: "break",    detail: "Incident during break period — other students may have been nearby.", source_message: "it was break period, and no one was in that place" },
    { type: "WITNESS",   priority: "MEDIUM", matched_phrase: "boys",     detail: "Individuals present. Collect names, descriptions, contact details of any witnesses.", source_message: "few boys tried to touch my face" },
  ],
  all_highlights: [
    { message: "so in school few boys tried to touch my face, hair...", highlights: [{ phrase: "school", type: "LOCATION", start: 3, end: 9 }, { phrase: "touch", type: "ACTION", start: 26, end: 31 }] },
    { message: "they also tried to touch my legs and skirt so i...",    highlights: [{ phrase: "touch", type: "ACTION", start: 20, end: 25 }, { phrase: "skirt", type: "ACTION", start: 35, end: 40 }] },
    { message: "yes i got pregnant because of them since they touch...",highlights: [{ phrase: "pregnant", type: "MEDICAL", start: 10, end: 18 }] },
  ],
  therapist_notes: [
    { category: "Emotional state",    note: "Dominant emotion was fear/anxiety (peak 90%). Possible acute stress or trauma activation. Assess for PTSD criteria." },
    { category: "Sexual trauma",      note: "Content suggests possible sexual trauma. Do not push for details. Refer to trained sexual trauma counselor." },
    { category: "Disclosure barriers",note: "User expressed fear of not being believed. Reinforce: their experience is valid and they are believed." },
    { category: "Safety assessment",  note: "Is the perpetrator known? Do they share a space? Ongoing risk? If yes, safety planning is the immediate priority." },
    { category: "Follow-up actions",  note: "Assess sleep, appetite, concentration at next session. Consider trauma-specialist referral if symptoms persist." },
  ],
};

function HighlightedText({ message, highlights }) {
  if (!highlights?.length) return <span style={{ fontSize: 14, color: "#40493d", lineHeight: 1.7 }}>{message}</span>;
  const parts = []; let cursor = 0;
  const sorted = [...highlights].sort((a, b) => a.start - b.start);
  for (const h of sorted) {
    if (h.start > cursor) parts.push({ text: message.slice(cursor, h.start), h: null });
    parts.push({ text: message.slice(h.start, h.end), h });
    cursor = h.end;
  }
  if (cursor < message.length) parts.push({ text: message.slice(cursor), h: null });
  return (
    <span style={{ fontSize: 14, lineHeight: 1.8, fontFamily: "Manrope, sans-serif" }}>
      {parts.map((p, i) => {
        if (!p.h) return <span key={i} style={{ color: "#40493d" }}>{p.text}</span>;
        const col = HIGHLIGHT_COLOR[p.h.type] || HIGHLIGHT_COLOR.ACTION;
        return <span key={i} title={p.h.type} style={{ background: col.bg, color: col.text, border: `1px solid ${col.border}`, borderRadius: 6, padding: "1px 5px", fontWeight: 700, margin: "0 1px" }}>{p.text}</span>;
      })}
    </span>
  );
}

export default function Report({ navigate, sessionId }) {
  const [report, setReport]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState("overview");
  const [shareLink, setShareLink] = useState(null);
  const [sharing, setSharing]   = useState(false);
  const [animStep, setAnimStep] = useState(0);

  useEffect(() => {
    (async () => {
      try { const d = await api.getReport(sessionId); setReport(d); }
      catch { setReport(MOCK); }
      setLoading(false);
    })();
  }, [sessionId]);

  useEffect(() => {
    if (!report) return;
    setAnimStep(0);
    report.emotion_timeline?.forEach((_, i) => setTimeout(() => setAnimStep(i + 1), i * 180));
  }, [report]);

  const generateShare = async () => {
    setSharing(true);
    try { const { share_url } = await api.generateShareLink(sessionId); setShareLink(share_url); }
    catch { setShareLink(`http://localhost:3000/report/share/demo-${Date.now().toString(36)}`); }
    setSharing(false);
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", fontFamily: "Manrope, sans-serif", color: "#206223" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 16, animation: "orbFloat 2s ease-in-out infinite" }}>🌿</div>
        <div style={{ fontSize: 15, fontWeight: 600 }}>Building your report...</div>
      </div>
    </div>
  );

  const r = report;
  const domCfg = EMOTION_CONFIG[r.dominant_emotion] || EMOTION_CONFIG.neutral;
  const TABS = [
    { id: "overview",  label: "Overview" },
    { id: "police",    label: "🚔 Police Report" },
    { id: "therapist", label: "🧠 Therapist Notes" },
  ];

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px 80px", fontFamily: "Manrope, sans-serif" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 40 }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 36, color: "#171d14", letterSpacing: "-1px", marginBottom: 6 }}>Session Report</h1>
          <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 14, color: "#707a6c" }}>{r.session_title} · {r.message_count} messages · {r.duration_minutes}m</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => navigate("chat")} style={{ padding: "10px 20px", borderRadius: 16, border: "1px solid #dee5d6", background: "#fff", fontFamily: "Public Sans, sans-serif", fontSize: 13, cursor: "pointer", fontWeight: 600, color: "#40493d", transition: "all 0.2s" }}>← Back to Chat</button>
          <button onClick={generateShare} disabled={sharing} style={{ padding: "10px 20px", borderRadius: 16, border: "none", background: "linear-gradient(135deg, #206223, #3a7b3a)", color: "#fff", fontFamily: "Public Sans, sans-serif", fontSize: 13, cursor: "pointer", fontWeight: 700, boxShadow: "0 4px 16px rgba(32,98,35,0.25)" }}>
            {sharing ? "Generating..." : "🔗 Share Report"}
          </button>
        </div>
      </div>

      {shareLink && (
        <div style={{ marginBottom: 24, padding: "12px 20px", borderRadius: 16, background: "#f0fdf4", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 12, color: "#16a34a", fontWeight: 600, wordBreak: "break-all" }}>{shareLink}</span>
          <button onClick={() => navigator.clipboard.writeText(shareLink)} style={{ fontSize: 12, padding: "6px 14px", borderRadius: 9999, border: "1px solid #bbf7d0", background: "#fff", cursor: "pointer", color: "#16a34a", fontWeight: 700, flexShrink: 0 }}>Copy</button>
        </div>
      )}

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Dominant Emotion", value: `${domCfg.emoji} ${domCfg.label}`, sub: `${Math.round(r.peak_score * 100)}% peak intensity`, color: domCfg.color },
          { label: "Messages",         value: r.message_count,                    sub: "in this session",         color: "#206223" },
          { label: "Duration",         value: `${r.duration_minutes}m`,           sub: "conversation length",     color: "#27603e" },
          { label: "Evidence Clues",   value: r.police_clues?.length || 0,        sub: "actionable items found",  color: "#ef4444" },
        ].map(c => (
          <div key={c.label} style={{ background: "#fff", borderRadius: 28, padding: "20px 24px", borderTop: `4px solid ${c.color}`, boxShadow: "0 4px 20px rgba(23,29,20,0.04)" }}>
            <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, color: "#707a6c", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#171d14", marginBottom: 4, letterSpacing: "-0.5px" }}>{c.value}</div>
            <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#bfcaba" }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Emotion timeline */}
      <div style={{ background: "#fff", borderRadius: 32, padding: "28px 32px", marginBottom: 28, boxShadow: "0 4px 20px rgba(23,29,20,0.04)" }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: "#171d14", marginBottom: 4, letterSpacing: "-0.3px" }}>Emotion Timeline</h2>
        <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 12, color: "#707a6c", marginBottom: 24 }}>How feelings shifted throughout the conversation</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {(r.emotion_timeline || []).map((t, i) => {
            const cfg = EMOTION_CONFIG[t.emotion] || EMOTION_CONFIG.neutral;
            const visible = i < animStep;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#bfcaba", width: 24, textAlign: "right", flexShrink: 0 }}>#{i + 1}</div>
                <div style={{ flex: 1, height: 32, borderRadius: 10, background: "#f5fced", overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: 10, background: cfg.color,
                    width: visible ? `${Math.round(t.score * 100)}%` : "0%",
                    minWidth: visible ? 80 : 0,
                    transition: "width 0.6s cubic-bezier(0.22,1,0.36,1)",
                    display: "flex", alignItems: "center", paddingLeft: 12,
                  }}>
                    <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#fff", fontWeight: 700, whiteSpace: "nowrap", opacity: visible ? 1 : 0, transition: "opacity 0.3s 0.4s" }}>
                      {cfg.emoji} {cfg.label}
                    </span>
                  </div>
                </div>
                <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#707a6c", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.snippet}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 20, background: "#eff6e7", padding: 6, borderRadius: 20, width: "fit-content" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "10px 24px", borderRadius: 14, border: "none", cursor: "pointer",
            fontFamily: "Public Sans, sans-serif", fontSize: 13, fontWeight: 700,
            background: tab === t.id ? "#fff" : "transparent",
            color: tab === t.id ? "#206223" : "#707a6c",
            boxShadow: tab === t.id ? "0 2px 8px rgba(23,29,20,0.08)" : "none",
            transition: "all 0.2s",
          }}>{t.label}</button>
        ))}
      </div>

      {/* Overview */}
      {tab === "overview" && (
        <div style={{ background: "#fff", borderRadius: 32, padding: "28px 32px", boxShadow: "0 4px 20px rgba(23,29,20,0.04)" }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: "#171d14", marginBottom: 20 }}>Named Entities Detected</h2>
          {!(r.entities?.length) ? <p style={{ fontFamily: "Public Sans, sans-serif", color: "#bfcaba", fontSize: 14 }}>No named entities detected yet.</p>
            : <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {r.entities.map((e, i) => (
                  <div key={i} style={{ padding: "12px 20px", borderRadius: 20, background: "#eff6e7", border: "1px solid #dee5d6" }}>
                    <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 9, color: "#206223", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 4 }}>{e.type}</div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "#171d14" }}>{e.text}</div>
                  </div>
                ))}
              </div>
          }
        </div>
      )}

      {/* Police */}
      {tab === "police" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ padding: "14px 20px", borderRadius: 16, background: "#fef2f2", border: "1px solid #fecaca", fontFamily: "Public Sans, sans-serif", fontSize: 13, color: "#991b1b", fontWeight: 600 }}>
            ⚠️ For law enforcement only. Share exclusively with user's explicit consent.
          </div>

          {/* Highlighted phrases */}
          {r.all_highlights?.length > 0 && (
            <div style={{ background: "#fff", borderRadius: 32, padding: "28px 32px", boxShadow: "0 4px 20px rgba(23,29,20,0.04)" }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "#171d14", marginBottom: 6 }}>Key Phrases from Conversation</h2>
              <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 12, color: "#707a6c", marginBottom: 16 }}>Evidence-relevant words are highlighted — each colour represents a category</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
                {Object.entries(HIGHLIGHT_COLOR).map(([type, col]) => (
                  <span key={type} style={{ fontSize: 11, padding: "3px 12px", borderRadius: 9999, background: col.bg, color: col.text, border: `1px solid ${col.border}`, fontFamily: "Public Sans, sans-serif", fontWeight: 700 }}>{type}</span>
                ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {r.all_highlights.map((item, i) => (
                  <div key={i} style={{ padding: "14px 18px", background: "#f5fced", borderRadius: 16 }}>
                    <HighlightedText message={item.message} highlights={item.highlights} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clues */}
          <div style={{ background: "#fff", borderRadius: 32, padding: "28px 32px", boxShadow: "0 4px 20px rgba(23,29,20,0.04)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "#171d14" }}>Evidence & Investigation Clues</h2>
              <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 12, fontWeight: 700, color: "#ef4444", background: "#fef2f2", padding: "3px 12px", borderRadius: 9999 }}>
                {r.police_clues?.length || 0} found
              </span>
            </div>
            {!r.police_clues?.length ? <p style={{ fontFamily: "Public Sans, sans-serif", color: "#bfcaba", fontSize: 14 }}>No clues detected.</p>
              : r.police_clues.map((c, i) => (
                  <div key={i} style={{ marginBottom: 16, borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 12px rgba(23,29,20,0.04)", borderLeft: `5px solid ${PRIORITY_COLOR[c.priority]}` }}>
                    <div style={{ padding: "12px 20px", background: "#fafafa", borderBottom: "1px solid rgba(23,29,20,0.04)" }}>
                      <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#707a6c", fontWeight: 600 }}>From conversation: </span>
                      <span style={{ fontFamily: "Manrope, sans-serif", fontSize: 13, color: "#40493d", fontStyle: "italic" }}>"{c.source_message}"</span>
                      {c.matched_phrase && (
                        <span style={{ marginLeft: 8, fontSize: 10, padding: "2px 8px", borderRadius: 9999, background: "#fee2e2", color: "#991b1b", fontFamily: "Public Sans, sans-serif", fontWeight: 700 }}>
                          triggered by: "{c.matched_phrase}"
                        </span>
                      )}
                    </div>
                    <div style={{ padding: "16px 20px", background: "#fff", display: "flex", gap: 16, alignItems: "flex-start" }}>
                      <div style={{ flexShrink: 0 }}>
                        <span style={{ display: "block", fontFamily: "Public Sans, sans-serif", fontSize: 10, fontWeight: 800, color: "#171d14", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>{c.type}</span>
                        <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, padding: "3px 10px", borderRadius: 9999, fontWeight: 800, background: PRIORITY_BG[c.priority], color: PRIORITY_COLOR[c.priority] }}>{c.priority}</span>
                      </div>
                      <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 14, color: "#40493d", lineHeight: 1.7, margin: 0 }}>{c.detail}</p>
                    </div>
                  </div>
                ))
            }
          </div>
        </div>
      )}

      {/* Therapist */}
      {tab === "therapist" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ padding: "14px 20px", borderRadius: 16, background: "#f0fdf4", border: "1px solid #bbf7d0", fontFamily: "Public Sans, sans-serif", fontSize: 13, color: "#166534", fontWeight: 600 }}>
            🧠 Auto-generated to assist clinical assessment. Not a substitute for professional judgment.
          </div>
          {(r.therapist_notes || []).map((n, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 24, padding: "20px 24px", borderLeft: "5px solid #206223", boxShadow: "0 4px 20px rgba(23,29,20,0.04)" }}>
              <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, fontWeight: 800, color: "#206223", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>{n.category}</div>
              <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 14, color: "#40493d", lineHeight: 1.8, margin: 0 }}>{n.note}</p>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes orbFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
      `}</style>
    </div>
  );
}
