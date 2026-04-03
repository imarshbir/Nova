import { useState, useEffect, useRef } from "react";
import { api } from "../utils/api";

const EMOTION_CONFIG = {
  joy:      { color: "#f59e0b", bg: "#fef3c7", label: "Joy",      emoji: "😊" },
  sadness:  { color: "#6366f1", bg: "#ede9fe", label: "Sadness",  emoji: "😔" },
  fear:     { color: "#8b5cf6", bg: "#f3e8ff", label: "Fear",     emoji: "😰" },
  anger:    { color: "#ef4444", bg: "#fee2e2", label: "Anger",    emoji: "😤" },
  disgust:  { color: "#10b981", bg: "#d1fae5", label: "Disgust",  emoji: "😣" },
  surprise: { color: "#3b82f6", bg: "#dbeafe", label: "Surprise", emoji: "😲" },
  neutral:  { color: "#9ca3af", bg: "#f3f4f6", label: "Neutral",  emoji: "😐" },
  anxiety:  { color: "#a78bfa", bg: "#ede9fe", label: "Anxiety",  emoji: "😟" },
};

const MOCK_RESPONSES = [
  { reply: "Hey, that sounds really hard. I'm glad you felt safe enough to share that with me — what happened?", emotion: "anxiety", score: 0.78 },
  { reply: "Ugh, that's so unfair. You didn't deserve that at all. Were you alone when it happened?", emotion: "sadness", score: 0.71 },
  { reply: "That must've been so scary. It's completely okay to feel shaken — anyone would. Do you remember what time it was?", emotion: "fear", score: 0.83 },
  { reply: "You're being really brave just talking about this. Seriously. Is there anyone you trust who knows?", emotion: "anxiety", score: 0.65 },
];
let mockIdx = 0;

export default function Chat({ navigate, sessionId, setSessionId }) {
  const [messages, setMessages] = useState([
    { role: "nova", text: "Hey! I'm Nova 🌿 — your safe space to talk. What's on your mind today?", emotion: "neutral", score: 0.5, entities: [], clues: [] }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState({ label: "neutral", score: 0.5 });
  const [recording, setRecording] = useState(false);
  const [useMock, setUseMock] = useState(false);
  const [liveClues, setLiveClues] = useState([]);
  const [liveEntities, setLiveEntities] = useState([]);
  const bottomRef = useRef(null);
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const textareaRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  useEffect(() => {
    if (!sessionId) {
      api.createSession()
        .then(s => setSessionId(s._id || s.id))
        .catch(() => { setUseMock(true); setSessionId("mock-" + Date.now()); });
    }
  }, []);

  const send = async (text) => {
    if (!text.trim() || loading) return;
    setMessages(m => [...m, { role: "user", text, emotion: null, entities: [], clues: [] }]);
    setInput("");
    setLoading(true);
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    try {
      let data;
      if (useMock) {
        await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
        const mock = MOCK_RESPONSES[mockIdx++ % MOCK_RESPONSES.length];
        data = { reply: mock.reply, analysis: { emotion: mock.emotion, score: mock.score, entities: [], clues: [] } };
      } else {
        data = await api.sendMessage(sessionId, text);
      }
      const { reply, analysis } = data;
      setCurrentEmotion({ label: analysis.emotion, score: analysis.score });
      if (analysis.clues?.length) setLiveClues(prev => {
        const all = [...prev, ...analysis.clues];
        const seen = new Set(); return all.filter(c => { const k = c.detail?.slice(0, 40); return seen.has(k) ? false : seen.add(k); });
      });
      if (analysis.entities?.length) setLiveEntities(prev => [...prev, ...analysis.entities].slice(-8));
      setMessages(m => [...m, { role: "nova", text: reply, emotion: analysis.emotion, score: analysis.score, entities: analysis.entities || [], clues: analysis.clues || [] }]);
    } catch (err) {
      if (err.name === "AbortError") {
        setMessages(m => [...m, { role: "nova", text: "Still thinking... phi3 can be slow. Try again in a moment!", emotion: "neutral", score: 0.5, entities: [], clues: [] }]);
      } else {
        setUseMock(true);
        setMessages(m => [...m, { role: "nova", text: "Lost connection for a sec — but I'm here. What were you saying?", emotion: "neutral", score: 0.5, entities: [], clues: [] }]);
      }
    }
    setLoading(false);
  };

  const startVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRef.current = mr; chunksRef.current = [];
      mr.ondataavailable = e => chunksRef.current.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        try { const { text } = await api.transcribeAudio(blob); if (text) setInput(text); } catch {}
      };
      mr.start(); setRecording(true);
    } catch { alert("Microphone access denied."); }
  };

  const em = EMOTION_CONFIG[currentEmotion.label] || EMOTION_CONFIG.neutral;
  const hasReport = messages.filter(m => m.role === "user").length >= 2;

  return (
    <div style={{ display: "flex", height: "calc(100vh - 57px)", background: "#f5fced", fontFamily: "Manrope, sans-serif" }}>

      {/* LEFT SIDEBAR */}
      <div style={{ width: 240, background: "#fff", borderRight: "none", padding: "24px 16px", display: "flex", flexDirection: "column", boxShadow: "0 0 40px rgba(23,29,20,0.04)", flexShrink: 0 }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 22, color: "#206223", marginBottom: 2 }}>Nova</div>
          <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, color: "#707a6c", letterSpacing: 1.5, textTransform: "uppercase" }}>Your Digital Sanctuary</div>
        </div>

        {[
          { icon: "🏠", label: "Home",       action: () => navigate("landing") },
          { icon: "💬", label: "Safe Space",  action: () => {}, active: true },
          { icon: "📊", label: "Report",      action: () => navigate("report") },
          { icon: "📋", label: "Sessions",    action: () => navigate("admin") },
        ].map(item => (
          <button key={item.label} onClick={item.action} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 16px", borderRadius: 16, border: "none", cursor: "pointer",
            background: item.active ? "#eff6e7" : "transparent",
            color: item.active ? "#206223" : "#40493d",
            fontFamily: "Public Sans, sans-serif", fontWeight: item.active ? 700 : 500, fontSize: 14,
            marginBottom: 4, width: "100%", textAlign: "left",
            transition: "all 0.2s",
          }}
            onMouseOver={e => { if (!item.active) e.currentTarget.style.background = "#f5fced"; }}
            onMouseOut={e => { if (!item.active) e.currentTarget.style.background = "transparent"; }}
          >
            <span>{item.icon}</span>{item.label}
          </button>
        ))}

        <div style={{ marginTop: "auto" }}>
          <button style={{
            width: "100%", background: "linear-gradient(135deg, #206223, #3a7b3a)",
            color: "#fff", border: "none", borderRadius: 16, padding: "14px 16px",
            fontFamily: "Public Sans, sans-serif", fontWeight: 700, fontSize: 13,
            cursor: "pointer", boxShadow: "0 8px 24px rgba(32,98,35,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            🆘 Get Immediate Help
          </button>
          <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, color: "#707a6c", textAlign: "center", marginTop: 8, lineHeight: 1.5 }}>
            iCall: 9152987821<br />Emergency: 112
          </p>
        </div>
      </div>

      {/* CHAT AREA */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        {/* Chat header */}
        <div style={{
          padding: "16px 24px", background: "#fff",
          boxShadow: "0 1px 0 rgba(23,29,20,0.06)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #206223, #3a7b3a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🌿</div>
            <div>
              <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 700, fontSize: 15, color: "#171d14" }}>Nova Session</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#206223", animation: "pulse 2s infinite" }} />
                <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#206223" }}>Active Listening</span>
              </div>
            </div>
          </div>

          {/* Emotion sync */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            background: em.bg, borderRadius: 9999, padding: "8px 20px",
            transition: "background 0.6s",
          }}>
            <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, fontWeight: 700, color: "#707a6c", textTransform: "uppercase", letterSpacing: 1.5 }}>Emotion Sync</span>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", background: em.color,
              animation: "pulse 2s infinite", opacity: 0.5 + currentEmotion.score * 0.5,
              transition: "background 0.6s",
            }} />
            <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 13, fontWeight: 600, color: em.color }}>
              {em.emoji} {em.label}
            </span>
          </div>

          {hasReport && (
            <button onClick={() => navigate("report")} style={{
              background: "linear-gradient(135deg, #206223, #3a7b3a)", color: "#fff",
              border: "none", borderRadius: 9999, padding: "8px 20px",
              fontFamily: "Public Sans, sans-serif", fontWeight: 700, fontSize: 12,
              cursor: "pointer", boxShadow: "0 4px 16px rgba(32,98,35,0.3)",
            }}>View Report →</button>
          )}

          {loading && (
            <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#206223", background: "#eff6e7", padding: "4px 12px", borderRadius: 9999, fontWeight: 600 }}>
              ⏳ Nova is thinking...
            </span>
          )}
          {useMock && !loading && (
            <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#f59e0b", background: "#fef3c7", padding: "4px 12px", borderRadius: 9999, fontWeight: 600 }}>
              ⚡ Demo mode
            </span>
          )}
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 16 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 10 }}>
              {m.role === "nova" && (
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #206223, #3a7b3a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🌿</div>
              )}
              <div style={{
                maxWidth: "65%", padding: "14px 20px",
                borderRadius: m.role === "user" ? "24px 24px 6px 24px" : "24px 24px 24px 6px",
                background: m.role === "user" ? "linear-gradient(135deg, #206223, #3a7b3a)" : "#fff",
                color: m.role === "user" ? "#fff" : "#171d14",
                fontFamily: "Manrope, sans-serif", fontSize: 15, lineHeight: 1.6,
                boxShadow: m.role === "nova" ? "0 4px 20px rgba(23,29,20,0.06)" : "0 4px 20px rgba(32,98,35,0.2)",
                animation: "msgIn 0.3s cubic-bezier(0.22,1,0.36,1)",
              }}>
                {m.text}
                {m.entities?.length > 0 && (
                  <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {m.entities.map((e, j) => (
                      <span key={j} style={{
                        fontSize: 10, padding: "2px 8px", borderRadius: 9999,
                        background: m.role === "user" ? "rgba(255,255,255,0.2)" : "#eff6e7",
                        color: m.role === "user" ? "rgba(255,255,255,0.9)" : "#206223", fontWeight: 600,
                      }}>{e.type}: {e.text}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #206223, #3a7b3a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🌿</div>
              <div style={{ padding: "14px 20px", background: "#fff", borderRadius: "24px 24px 24px 6px", boxShadow: "0 4px 20px rgba(23,29,20,0.06)" }}>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#bfcaba", animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div style={{ padding: "16px 24px", background: "#fff", borderTop: "1px solid rgba(23,29,20,0.04)" }}>
          {/* Quick actions */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {["Journal Entry", "Voice Memo", "Attachment"].map(a => (
              <button key={a} style={{
                padding: "4px 12px", borderRadius: 9999, border: "1px solid #dee5d6",
                background: "transparent", fontFamily: "Public Sans, sans-serif", fontSize: 10,
                fontWeight: 600, color: "#707a6c", textTransform: "uppercase", letterSpacing: 1, cursor: "pointer",
                transition: "all 0.2s",
              }}
                onMouseOver={e => { e.currentTarget.style.borderColor = "#206223"; e.currentTarget.style.color = "#206223"; }}
                onMouseOut={e => { e.currentTarget.style.borderColor = "#dee5d6"; e.currentTarget.style.color = "#707a6c"; }}
              >{a}</button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "flex-end", background: "#f5fced", borderRadius: 24, padding: "8px 8px 8px 20px" }}>
            <textarea ref={textareaRef} value={input}
              onChange={e => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"; }}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
              placeholder="Type your heart out..."
              rows={1} style={{
                flex: 1, background: "transparent", border: "none", outline: "none", resize: "none",
                fontFamily: "Manrope, sans-serif", fontSize: 15, color: "#171d14", lineHeight: 1.5,
                padding: "6px 0", maxHeight: 120,
              }}
            />
            <button onClick={recording ? () => { mediaRef.current?.stop(); setRecording(false); } : startVoice} style={{
              width: 40, height: 40, borderRadius: "50%", border: "none", cursor: "pointer",
              background: recording ? "#ef4444" : "#dee5d6", color: recording ? "#fff" : "#40493d",
              fontSize: 16, transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>🎙</button>
            <button onClick={() => send(input)} disabled={!input.trim() || loading} style={{
              width: 40, height: 40, borderRadius: "50%", border: "none", cursor: input.trim() && !loading ? "pointer" : "default",
              background: input.trim() && !loading ? "linear-gradient(135deg, #206223, #3a7b3a)" : "#dee5d6",
              color: "#fff", fontSize: 18, fontWeight: 700, transition: "all 0.2s",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              boxShadow: input.trim() && !loading ? "0 4px 16px rgba(32,98,35,0.3)" : "none",
            }}>↑</button>
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR - Live Analysis */}
      <div style={{ width: 260, background: "#fff", borderLeft: "none", boxShadow: "-1px 0 0 rgba(23,29,20,0.04)", padding: "24px 20px", overflowY: "auto", flexShrink: 0 }}>
        <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 16, color: "#171d14", marginBottom: 20 }}>Live Analysis</div>

        {/* Sentiment */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, fontWeight: 700, color: "#707a6c", textTransform: "uppercase", letterSpacing: 1.5 }}>Sentiment</span>
            <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, fontWeight: 700, color: em.color, background: em.bg, padding: "2px 10px", borderRadius: 9999 }}>
              {em.emoji} {em.label}
            </span>
          </div>
          <div style={{ height: 6, borderRadius: 9999, background: "#eff6e7", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${Math.round(currentEmotion.score * 100)}%`, background: em.color, borderRadius: 9999, transition: "width 0.8s cubic-bezier(0.22,1,0.36,1)" }} />
          </div>
        </div>

        {/* Clues */}
        {liveClues.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, fontWeight: 700, color: "#707a6c", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 }}>Detected Clues</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {liveClues.slice(-4).map((c, i) => (
                <div key={i} style={{
                  padding: "8px 12px", borderRadius: 12,
                  background: c.type === "EVIDENCE" ? "#fef3c7" : c.type === "FORENSIC" ? "#fee2e2" : c.type === "MEDICAL" ? "#fce7f3" : "#eff6e7",
                  borderLeft: `3px solid ${c.type === "EVIDENCE" ? "#f59e0b" : c.type === "FORENSIC" ? "#ef4444" : c.type === "MEDICAL" ? "#ec4899" : "#206223"}`,
                }}>
                  <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 9, fontWeight: 700, color: "#707a6c", textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>{c.type}</div>
                  <div style={{ fontFamily: "Manrope, sans-serif", fontSize: 11, color: "#171d14", lineHeight: 1.5 }}>{c.detail?.slice(0, 70)}...</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Entities */}
        {liveEntities.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, fontWeight: 700, color: "#707a6c", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 }}>Named Entities</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {liveEntities.slice(-3).map((e, i) => (
                <div key={i} style={{ background: "#f5fced", borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#dee5d6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>📍</div>
                  <div>
                    <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 700, fontSize: 13, color: "#171d14" }}>{e.text}</div>
                    <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, color: "#707a6c" }}>{e.type}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Daily focus */}
        <div style={{ borderRadius: 20, overflow: "hidden", background: "linear-gradient(135deg, #206223, #3a7b3a)", padding: "20px 16px", marginTop: "auto" }}>
          <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 9, fontWeight: 700, color: "rgba(172,244,164,0.7)", textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>Daily Focus</div>
          <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 16, color: "#fff" }}>You are not alone 🌿</div>
          <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "rgba(245,252,237,0.7)", marginTop: 6, lineHeight: 1.5 }}>Every step forward, no matter how small, is still progress.</div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes bounce { 0%,80%,100%{transform:scale(0.6);opacity:0.4} 40%{transform:scale(1);opacity:1} }
        @keyframes msgIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}
