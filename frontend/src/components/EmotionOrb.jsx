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

export default function EmotionOrb({ emotion, score }) {
  const cfg = EMOTION_CONFIG[emotion] || EMOTION_CONFIG.neutral;
  const intensity = score || 0.5;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{
        width: 36, height: 36, borderRadius: "50%",
        background: cfg.color,
        opacity: 0.2 + intensity * 0.8,
        animation: "pulse 2s ease-in-out infinite",
        flexShrink: 0,
        boxShadow: `0 0 ${Math.round(intensity * 16)}px ${cfg.color}`,
        transition: "background 0.6s ease, box-shadow 0.6s ease"
      }} />
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#1a1a2e" }}>
          {cfg.emoji} {cfg.label}
        </div>
        <div style={{ fontSize: 11, color: "#999" }}>
          {Math.round(intensity * 100)}% confidence
        </div>
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: ${0.2 + intensity * 0.6}; }
          50% { transform: scale(1.15); opacity: ${0.4 + intensity * 0.6}; }
        }
      `}</style>
    </div>
  );
}

export { EMOTION_CONFIG };
