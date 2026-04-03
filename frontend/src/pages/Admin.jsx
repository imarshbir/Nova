import { useState, useEffect } from "react";
import { api } from "../utils/api";

const EMOTION_CONFIG = {
  joy:      { color: "#f59e0b", emoji: "😊" },
  sadness:  { color: "#6366f1", emoji: "😔" },
  fear:     { color: "#8b5cf6", emoji: "😰" },
  anger:    { color: "#ef4444", emoji: "😤" },
  neutral:  { color: "#9ca3af", emoji: "😐" },
  anxiety:  { color: "#a78bfa", emoji: "😟" },
};

const MOCK_SESSIONS = [
  { _id: "s1", title: "Feeling overwhelmed at work", message_count: 14, dominant_emotion: "anxiety", created_at: "2026-04-01T10:23:00Z", duration_minutes: 18 },
  { _id: "s2", title: "Incident near MG Road",       message_count: 9,  dominant_emotion: "fear",    created_at: "2026-03-30T21:05:00Z", duration_minutes: 12 },
  { _id: "s3", title: "Struggling with studies",     message_count: 6,  dominant_emotion: "sadness", created_at: "2026-03-28T15:44:00Z", duration_minutes: 8  },
];

export default function Admin({ navigate }) {
  const [sessions, setSessions] = useState([]);
  const [stats, setStats]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [s, st] = await Promise.all([api.getSessions(), api.getStats()]);
        setSessions(s); setStats(st);
      } catch {
        setSessions(MOCK_SESSIONS);
        setStats({ total_sessions: 3, total_messages: 29, avg_duration: 13, emotion_distribution: [] });
      }
      setLoading(false);
    })();
  }, []);

  const fmt = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const handleDelete = async (id) => {
    if (!confirm("Delete this session permanently?")) return;
    setDeleting(id);
    try { await api.deleteSession(id); } catch {}
    setSessions(s => s.filter(x => (x._id || x.id) !== id));
    setDeleting(null);
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px 80px", fontFamily: "Manrope, sans-serif" }}>

      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: "#171d14", letterSpacing: "-1px", marginBottom: 6 }}>Past Sessions</h1>
        <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 14, color: "#707a6c" }}>All conversations stored securely in your private vault.</p>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 40 }}>
          {[
            { label: "Total Sessions", value: stats.total_sessions, icon: "💬" },
            { label: "Total Messages", value: stats.total_messages, icon: "📨" },
            { label: "Avg Duration",   value: `${stats.avg_duration}m`, icon: "⏱" },
          ].map(s => (
            <div key={s.label} style={{ background: "#fff", borderRadius: 24, padding: "20px 24px", boxShadow: "0 4px 20px rgba(23,29,20,0.04)", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 16, background: "#eff6e7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{s.icon}</div>
              <div>
                <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, color: "#707a6c", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: "#171d14" }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Session list */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: "#707a6c", fontFamily: "Public Sans, sans-serif" }}>Loading sessions...</div>
      ) : sessions.length === 0 ? (
        <div style={{ textAlign: "center", padding: 80 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🌿</div>
          <p style={{ fontFamily: "Public Sans, sans-serif", color: "#707a6c", fontSize: 16, marginBottom: 24 }}>No sessions yet. Start your first conversation.</p>
          <button onClick={() => navigate("chat")} style={{ background: "linear-gradient(135deg, #206223, #3a7b3a)", color: "#fff", border: "none", borderRadius: 9999, padding: "14px 36px", fontFamily: "Public Sans, sans-serif", fontWeight: 700, fontSize: 15, cursor: "pointer", boxShadow: "0 8px 24px rgba(32,98,35,0.3)" }}>
            Start Talking →
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {sessions.map(s => {
            const id  = s._id || s.id;
            const cfg = EMOTION_CONFIG[s.dominant_emotion] || EMOTION_CONFIG.neutral;
            return (
              <div key={id} style={{ background: "#fff", borderRadius: 24, padding: "20px 24px", display: "flex", alignItems: "center", gap: 20, boxShadow: "0 4px 20px rgba(23,29,20,0.04)", transition: "all 0.2s" }}
                onMouseOver={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(23,29,20,0.08)"; }}
                onMouseOut={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(23,29,20,0.04)"; }}
              >
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: cfg.color, opacity: 0.9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{cfg.emoji}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 16, color: "#171d14", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}</div>
                  <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 12, color: "#707a6c" }}>
                    {fmt(s.created_at)} · {s.message_count} messages · {s.duration_minutes}m
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button onClick={() => navigate("report", id)} style={{ padding: "8px 18px", borderRadius: 12, border: "1px solid #dee5d6", background: "#fff", fontFamily: "Public Sans, sans-serif", fontSize: 12, cursor: "pointer", fontWeight: 600, color: "#40493d", transition: "all 0.2s" }}
                    onMouseOver={e => { e.currentTarget.style.borderColor = "#206223"; e.currentTarget.style.color = "#206223"; }}
                    onMouseOut={e => { e.currentTarget.style.borderColor = "#dee5d6"; e.currentTarget.style.color = "#40493d"; }}
                  >Report</button>
                  <button onClick={() => navigate("chat", id)} style={{ padding: "8px 18px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #206223, #3a7b3a)", color: "#fff", fontFamily: "Public Sans, sans-serif", fontSize: 12, cursor: "pointer", fontWeight: 700, boxShadow: "0 4px 12px rgba(32,98,35,0.25)" }}>Continue</button>
                  <button onClick={() => handleDelete(id)} disabled={deleting === id} style={{ padding: "8px 12px", borderRadius: 12, border: "1px solid #fecaca", background: "#fff", color: "#ef4444", fontSize: 14, cursor: "pointer", transition: "all 0.2s" }}
                    onMouseOver={e => { e.currentTarget.style.background = "#fef2f2"; }}
                    onMouseOut={e => { e.currentTarget.style.background = "#fff"; }}
                  >🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
