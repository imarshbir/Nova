export default function Navbar({ page, navigate }) {
  const tabs = [
    { id: "chat",   label: "💬 Chat" },
    { id: "report", label: "📊 Report" },
    { id: "admin",  label: "📋 Sessions" },
  ];

  return (
    <nav style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 32px",
      background: "rgba(245,252,237,0.85)", backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      boxShadow: "0 1px 0 rgba(23,29,20,0.06)",
      position: "sticky", top: 0, zIndex: 100, fontFamily: "Manrope, sans-serif",
    }}>
      <button onClick={() => navigate("landing")} style={{
        fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 20,
        color: "#206223", background: "none", border: "none", cursor: "pointer",
        letterSpacing: "-0.5px",
      }}>Nova</button>

      <div style={{ display: "flex", gap: 4, background: "#eff6e7", padding: 4, borderRadius: 16 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => navigate(t.id)} style={{
            padding: "8px 20px", borderRadius: 12, border: "none", cursor: "pointer",
            fontFamily: "Public Sans, sans-serif", fontSize: 13, fontWeight: 600,
            background: page === t.id ? "#fff" : "transparent",
            color: page === t.id ? "#206223" : "#707a6c",
            boxShadow: page === t.id ? "0 2px 8px rgba(23,29,20,0.08)" : "none",
            transition: "all 0.2s",
          }}>{t.label}</button>
        ))}
      </div>

      <button onClick={() => navigate("chat")} style={{
        background: "linear-gradient(135deg, #206223, #3a7b3a)",
        color: "#fff", border: "none", borderRadius: 9999,
        padding: "8px 20px", fontFamily: "Public Sans, sans-serif",
        fontWeight: 700, fontSize: 12, cursor: "pointer",
        boxShadow: "0 4px 16px rgba(32,98,35,0.25)", transition: "all 0.2s",
      }}>+ New Chat</button>
    </nav>
  );
}
