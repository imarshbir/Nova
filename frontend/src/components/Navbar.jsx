export default function Navbar({ page, navigate }) {
  const tabs = [
    { id: "chat", label: "Chat" },
    { id: "report", label: "Report" },
    { id: "admin", label: "Sessions" },
  ];

  return (
    <nav style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 24px", background: "#ffffff",
      borderBottom: "1px solid #e5e5e5", position: "sticky", top: 0, zIndex: 100
    }}>
      <button onClick={() => navigate("landing")} style={{
        fontWeight: 700, fontSize: 20, color: "#1a1a2e", background: "none",
        border: "none", cursor: "pointer", letterSpacing: "-0.5px"
      }}>
        Nova
      </button>
      <div style={{ display: "flex", gap: 4 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => navigate(t.id)} style={{
            padding: "6px 16px", borderRadius: 8, border: "none", cursor: "pointer",
            fontSize: 14, fontWeight: 500,
            background: page === t.id ? "#1a1a2e" : "transparent",
            color: page === t.id ? "#fff" : "#666",
            transition: "all 0.15s"
          }}>{t.label}</button>
        ))}
      </div>
    </nav>
  );
}
