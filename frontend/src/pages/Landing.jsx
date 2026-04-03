import { useEffect, useRef, useState } from "react";

export default function Landing({ navigate }) {
  const orbRef = useRef(null);
  const heroRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [emerged, setEmerged] = useState(false);

  useEffect(() => {
    setTimeout(() => setEmerged(true), 100);

    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouse = (e) => {
      setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouse, { passive: true });

    // Intersection Observer for scroll reveals
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add("nova-revealed");
      }),
      { threshold: 0.15 }
    );
    document.querySelectorAll(".nova-reveal").forEach(el => observer.observe(el));

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouse);
      observer.disconnect();
    };
  }, []);

  const parallax = (factor) => ({
    transform: `translateY(${scrollY * factor}px)`,
  });

  return (
    <div style={{ background: "#f5fced", minHeight: "100vh", overflow: "hidden" }}>

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(245,252,237,0.72)", backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: "0 20px 40px rgba(23,29,20,0.06)",
        padding: "16px 48px", display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 22, color: "#206223", letterSpacing: "-0.5px" }}>
          Nova
        </div>
        <div style={{ display: "flex", gap: 36, fontFamily: "Public Sans, sans-serif", fontSize: 13, fontWeight: 600 }}>
          {["Safe Space", "Journal", "Therapist"].map((t, i) => (
            <a key={t} href="#" style={{
              color: i === 0 ? "#206223" : "#27603e",
              opacity: i === 0 ? 1 : 0.65,
              textDecoration: "none",
              borderBottom: i === 0 ? "2px solid #206223" : "none",
              paddingBottom: 2,
              transition: "all 0.3s",
            }}>{t}</a>
          ))}
        </div>
        <button onClick={() => navigate("chat")} style={{
          background: "linear-gradient(135deg, #206223, #3a7b3a)",
          color: "#fff", border: "none", borderRadius: 9999,
          padding: "10px 24px", fontFamily: "Public Sans, sans-serif",
          fontWeight: 700, fontSize: 13, cursor: "pointer",
          boxShadow: "0 8px 24px rgba(32,98,35,0.3)",
          transition: "transform 0.2s, box-shadow 0.2s",
        }}
          onMouseOver={e => { e.target.style.transform = "scale(1.04)"; e.target.style.boxShadow = "0 12px 32px rgba(32,98,35,0.4)"; }}
          onMouseOut={e => { e.target.style.transform = "scale(1)"; e.target.style.boxShadow = "0 8px 24px rgba(32,98,35,0.3)"; }}
        >
          Start Your Journey
        </button>
      </nav>

      {/* HERO */}
      <section ref={heroRef} style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "120px 48px 80px", position: "relative", overflow: "hidden" }}>

        {/* Ambient orb bg */}
        <div style={{
          position: "absolute", width: 600, height: 600,
          background: "radial-gradient(circle, rgba(172,244,164,0.5) 0%, rgba(32,98,35,0.15) 50%, transparent 70%)",
          filter: "blur(60px)", borderRadius: "50%",
          top: "50%", left: "50%",
          transform: `translate(-50%, -50%) translate(${(mousePos.x - 0.5) * 40}px, ${(mousePos.y - 0.5) * 40}px)`,
          transition: "transform 0.8s cubic-bezier(0.22,1,0.36,1)",
          pointerEvents: "none",
        }} />

        {/* Badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          padding: "8px 20px", borderRadius: 9999,
          background: "#e3ebdc", color: "#206223",
          fontFamily: "Public Sans, sans-serif", fontSize: 11, fontWeight: 700,
          letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 32,
          opacity: emerged ? 1 : 0, transform: emerged ? "translateY(0)" : "translateY(20px)",
          transition: "all 0.8s cubic-bezier(0.22,1,0.36,1)",
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#206223", display: "inline-block" }} />
          Private by Default
        </div>

        {/* Hero headline */}
        <h1 style={{
          fontFamily: "Manrope, sans-serif", fontWeight: 800,
          fontSize: "clamp(3rem, 7vw, 6rem)",
          color: "#171d14", lineHeight: 1.05,
          textAlign: "center", maxWidth: 900, marginBottom: 24,
          letterSpacing: "-2px",
          opacity: emerged ? 1 : 0, transform: emerged ? "translateY(0)" : "translateY(40px)",
          transition: "all 1.2s cubic-bezier(0.22,1,0.36,1) 0.1s",
        }}>
          A digital sanctuary<br />
          for{" "}
          <span style={{ color: "#206223", fontStyle: "italic", position: "relative" }}>
            trauma healing
            <span style={{
              position: "absolute", bottom: -4, left: 0, right: 0, height: 3,
              background: "linear-gradient(90deg, #206223, #91d78a)",
              borderRadius: 9999,
            }} />
          </span>.
        </h1>

        <p style={{
          fontFamily: "Manrope, sans-serif", fontSize: 18, color: "#40493d",
          maxWidth: 560, textAlign: "center", lineHeight: 1.7, marginBottom: 48,
          opacity: emerged ? 0.8 : 0, transform: emerged ? "translateY(0)" : "translateY(30px)",
          transition: "all 1.2s cubic-bezier(0.22,1,0.36,1) 0.25s",
        }}>
          Nova provides a safe, empathetic space to navigate your journey.
          Private, emotion-aware, and built for your growth.
        </p>

        {/* CTAs */}
        <div style={{
          display: "flex", gap: 16,
          opacity: emerged ? 1 : 0, transform: emerged ? "translateY(0)" : "translateY(20px)",
          transition: "all 1.2s cubic-bezier(0.22,1,0.36,1) 0.4s",
        }}>
          <button onClick={() => navigate("chat")} style={{
            background: "linear-gradient(135deg, #206223, #3a7b3a)",
            color: "#fff", border: "none", borderRadius: 9999,
            padding: "16px 40px", fontFamily: "Public Sans, sans-serif",
            fontWeight: 700, fontSize: 16, cursor: "pointer",
            boxShadow: "0 12px 40px rgba(32,98,35,0.35)",
            transition: "all 0.3s cubic-bezier(0.22,1,0.36,1)",
          }}
            onMouseOver={e => { e.currentTarget.style.transform = "scale(1.04) translateY(-2px)"; e.currentTarget.style.boxShadow = "0 20px 50px rgba(32,98,35,0.45)"; }}
            onMouseOut={e => { e.currentTarget.style.transform = "scale(1) translateY(0)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(32,98,35,0.35)"; }}
          >Start Your Journey</button>
          <button onClick={() => navigate("admin")} style={{
            background: "#eff6e7", color: "#206223",
            border: "none", borderRadius: 9999,
            padding: "16px 40px", fontFamily: "Public Sans, sans-serif",
            fontWeight: 700, fontSize: 16, cursor: "pointer",
            transition: "all 0.3s",
          }}
            onMouseOver={e => { e.currentTarget.style.background = "#dee5d6"; }}
            onMouseOut={e => { e.currentTarget.style.background = "#eff6e7"; }}
          >View Sessions</button>
        </div>

        {/* Floating Orb */}
        <div ref={orbRef} style={{
          position: "relative", marginTop: 64,
          opacity: emerged ? 1 : 0, transition: "opacity 1.5s 0.6s",
          ...parallax(-0.1),
        }}>
          {/* Glow */}
          <div style={{
            position: "absolute", inset: -80,
            background: "radial-gradient(circle, rgba(172,244,164,0.6) 0%, rgba(32,98,35,0.2) 50%, transparent 70%)",
            filter: "blur(40px)", borderRadius: "50%",
            animation: "orbPulse 4s ease-in-out infinite",
          }} />
          {/* Orb */}
          <div style={{
            width: 240, height: 240, borderRadius: "50%",
            background: "rgba(255,255,255,0.4)",
            backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.3)",
            boxShadow: "0 40px 80px rgba(23,29,20,0.12)",
            display: "flex", alignItems: "center", justifyContent: "center",
            position: "relative", overflow: "hidden",
            animation: "orbFloat 6s ease-in-out infinite",
          }}>
            <div style={{
              position: "absolute", inset: 0,
              background: "linear-gradient(135deg, rgba(32,98,35,0.08) 0%, transparent 50%, rgba(40,107,51,0.08) 100%)",
            }} />
            <div style={{ fontSize: 80, filter: "drop-shadow(0 8px 24px rgba(32,98,35,0.3))" }}>🌿</div>
          </div>

          {/* Floating badges */}
          <div style={{
            position: "absolute", top: "20%", left: -160,
            background: "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)",
            borderRadius: 16, padding: "12px 20px",
            boxShadow: "0 20px 40px rgba(23,29,20,0.08)",
            display: "flex", alignItems: "center", gap: 10,
            fontFamily: "Public Sans, sans-serif", fontSize: 13, fontWeight: 600, color: "#206223",
            animation: "floatBadge1 4s ease-in-out infinite",
            whiteSpace: "nowrap",
          }}>
            <span style={{ fontSize: 18 }}>🧠</span> Emotionally Aware
          </div>
          <div style={{
            position: "absolute", bottom: "20%", right: -160,
            background: "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)",
            borderRadius: 16, padding: "12px 20px",
            boxShadow: "0 20px 40px rgba(23,29,20,0.08)",
            display: "flex", alignItems: "center", gap: 10,
            fontFamily: "Public Sans, sans-serif", fontSize: 13, fontWeight: 600, color: "#206223",
            animation: "floatBadge2 5s ease-in-out infinite",
            whiteSpace: "nowrap",
          }}>
            <span style={{ fontSize: 18 }}>🔒</span> End-to-End Private
          </div>
        </div>

        {/* Scroll hint */}
        <div style={{
          position: "absolute", bottom: 40,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
          opacity: emerged ? 0.4 : 0, transition: "opacity 2s 1s",
          fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#206223",
          letterSpacing: 2, textTransform: "uppercase",
        }}>
          <span>Scroll</span>
          <div style={{ width: 1, height: 40, background: "linear-gradient(180deg, #206223, transparent)", animation: "scrollHint 2s ease-in-out infinite" }} />
        </div>
      </section>

      {/* BENTO FEATURES */}
      <section style={{ padding: "120px 48px", maxWidth: 1200, margin: "0 auto" }}>

        <div className="nova-reveal" style={{
          textAlign: "center", marginBottom: 64,
          opacity: 0, transform: "translateY(40px)",
          transition: "all 0.9s cubic-bezier(0.22,1,0.36,1)",
        }}>
          <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, fontWeight: 700, color: "#206223", letterSpacing: 3, textTransform: "uppercase", marginBottom: 16 }}>Why Nova</p>
          <h2 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: "clamp(2rem, 4vw, 3.5rem)", color: "#171d14", letterSpacing: "-1.5px", lineHeight: 1.1 }}>
            Every feature designed<br />with care and intention.
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 20 }}>

          {/* Big card */}
          <div className="nova-reveal" style={{
            gridColumn: "span 8", background: "#eff6e7", borderRadius: 48,
            padding: 56, minHeight: 380, position: "relative", overflow: "hidden",
            opacity: 0, transform: "translateY(40px)",
            transition: "all 0.9s cubic-bezier(0.22,1,0.36,1) 0.1s",
            cursor: "pointer",
          }}
            onMouseOver={e => { e.currentTarget.style.background = "#e9f0e1"; e.currentTarget.style.transform = "translateY(-4px)"; }}
            onMouseOut={e => { e.currentTarget.style.background = "#eff6e7"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div style={{ fontSize: 40, marginBottom: 24 }}>💬</div>
            <h3 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 36, color: "#171d14", letterSpacing: "-1px", lineHeight: 1.2, marginBottom: 16 }}>
              Talk freely,<br />without judgment.
            </h3>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 16, color: "#40493d", lineHeight: 1.8, maxWidth: 420 }}>
              Our AI companion listens with empathy, asks one question at a time, and never rushes you.
            </p>
            <div style={{
              position: "absolute", bottom: -40, right: -40, fontSize: 200, opacity: 0.06,
              transition: "opacity 0.3s",
            }}>✦</div>
          </div>

          {/* Green card */}
          <div className="nova-reveal" style={{
            gridColumn: "span 4", background: "linear-gradient(135deg, #206223, #3a7b3a)",
            borderRadius: 48, padding: 48, display: "flex", flexDirection: "column", justifyContent: "space-between",
            opacity: 0, transform: "translateY(40px)",
            transition: "all 0.9s cubic-bezier(0.22,1,0.36,1) 0.2s",
            boxShadow: "0 24px 60px rgba(32,98,35,0.3)",
            cursor: "pointer",
          }}
            onMouseOver={e => { e.currentTarget.style.transform = "translateY(-4px) scale(1.01)"; }}
            onMouseOut={e => { e.currentTarget.style.transform = "translateY(0) scale(1)"; }}
          >
            <div style={{ fontSize: 40 }}>📊</div>
            <div>
              <h3 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 26, color: "#fff", marginBottom: 10 }}>Smart reports</h3>
              <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 14, color: "rgba(172,244,164,0.85)", lineHeight: 1.6 }}>
                Emotion timelines, evidence clues, and therapist insights — all generated automatically.
              </p>
            </div>
          </div>

          {/* White card */}
          <div className="nova-reveal" style={{
            gridColumn: "span 4", background: "#ffffff",
            borderRadius: 48, padding: 48,
            display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
            boxShadow: "0 20px 40px rgba(23,29,20,0.04)",
            opacity: 0, transform: "translateY(40px)",
            transition: "all 0.9s cubic-bezier(0.22,1,0.36,1) 0.3s",
            cursor: "pointer",
          }}
            onMouseOver={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 32px 64px rgba(23,29,20,0.08)"; }}
            onMouseOut={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 20px 40px rgba(23,29,20,0.04)"; }}
          >
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#abf4ac", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, marginBottom: 24, transition: "transform 0.3s" }}>🛡️</div>
            <h3 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 22, color: "#171d14", marginBottom: 8 }}>Private by default</h3>
            <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 13, color: "#40493d", lineHeight: 1.7 }}>Your conversations are yours. Share only what you choose, with who you trust.</p>
          </div>

          {/* Wide card */}
          <div className="nova-reveal" style={{
            gridColumn: "span 8", background: "#dee5d6",
            borderRadius: 48, padding: 48,
            display: "flex", alignItems: "center", gap: 40,
            opacity: 0, transform: "translateY(40px)",
            transition: "all 0.9s cubic-bezier(0.22,1,0.36,1) 0.4s",
            cursor: "pointer",
          }}
            onMouseOver={e => { e.currentTarget.style.background = "#d5dcce"; e.currentTarget.style.transform = "translateY(-4px)"; }}
            onMouseOut={e => { e.currentTarget.style.background = "#dee5d6"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 36, marginBottom: 20 }}>🌊</div>
              <h3 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 30, color: "#171d14", letterSpacing: "-0.5px", marginBottom: 12 }}>Emotion-aware technology.</h3>
              <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 15, color: "#40493d", lineHeight: 1.8 }}>
                Nova detects subtle shifts in tone using HuggingFace models and spaCy NER — adapting its support in real-time.
              </p>
            </div>
            {/* Mini emotion demo */}
            <div style={{ flexShrink: 0, background: "#fff", borderRadius: 32, padding: 24, width: 180, boxShadow: "0 12px 32px rgba(23,29,20,0.08)", transform: "rotate(2deg)", transition: "transform 0.5s" }}>
              {[
                { e: "😰", l: "Anxiety", w: "85%", c: "#a78bfa" },
                { e: "😔", l: "Sadness", w: "60%", c: "#6366f1" },
                { e: "😤", l: "Anger",   w: "40%", c: "#ef4444" },
              ].map(x => (
                <div key={x.l} style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 10, color: "#888", fontFamily: "Public Sans, sans-serif", fontWeight: 600, marginBottom: 4 }}>{x.e} {x.l}</div>
                  <div style={{ height: 6, borderRadius: 9999, background: "#f0f0f0" }}>
                    <div style={{ width: x.w, height: "100%", borderRadius: 9999, background: x.c }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* DEMO CHAT PREVIEW */}
      <section style={{ padding: "80px 48px", maxWidth: 1200, margin: "0 auto" }}>
        <div className="nova-reveal" style={{
          background: "#171d14", borderRadius: 48, padding: 64,
          display: "flex", gap: 60, alignItems: "center",
          opacity: 0, transform: "translateY(60px)",
          transition: "all 1s cubic-bezier(0.22,1,0.36,1)",
          position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: -100, right: -100,
            width: 400, height: 400,
            background: "radial-gradient(circle, rgba(172,244,164,0.15) 0%, transparent 70%)",
            borderRadius: "50%",
          }} />
          <div style={{ flex: 1, position: "relative", zIndex: 1 }}>
            <p style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, fontWeight: 700, color: "#91d78a", letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 }}>Live Demo</p>
            <h2 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 44, color: "#f5fced", letterSpacing: "-1.5px", lineHeight: 1.1, marginBottom: 24 }}>
              See Nova in action — right now.
            </h2>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: 16, color: "#bfcaba", lineHeight: 1.8, marginBottom: 40, maxWidth: 400 }}>
              Start a conversation. Watch emotions detected in real-time. Generate a full intelligence report in seconds.
            </p>
            <button onClick={() => navigate("chat")} style={{
              background: "linear-gradient(135deg, #206223, #3a7b3a)",
              color: "#fff", border: "none", borderRadius: 9999,
              padding: "16px 40px", fontFamily: "Public Sans, sans-serif",
              fontWeight: 700, fontSize: 16, cursor: "pointer",
              boxShadow: "0 12px 40px rgba(32,98,35,0.5)",
              transition: "all 0.3s",
            }}
              onMouseOver={e => { e.currentTarget.style.transform = "scale(1.04)"; }}
              onMouseOut={e => { e.currentTarget.style.transform = "scale(1)"; }}
            >Open Nova Chat →</button>
          </div>

          {/* Chat preview mockup */}
          <div style={{ width: 340, flexShrink: 0, position: "relative", zIndex: 1 }}>
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 28, padding: 24, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#206223", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🌿</div>
                <div>
                  <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 700, fontSize: 13, color: "#f5fced" }}>Nova</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#91d78a", animation: "pulse 2s infinite" }} />
                    <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 10, color: "#91d78a" }}>Active Listening</span>
                  </div>
                </div>
              </div>
              {[
                { role: "nova", text: "Hey — I'm here for you. What's on your mind today? 🤍" },
                { role: "user", text: "I've been really stressed about what happened at school..." },
                { role: "nova", text: "That sounds really tough. You're safe here — can you tell me a bit more?" },
              ].map((m, i) => (
                <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 12 }}>
                  <div style={{
                    maxWidth: "80%", padding: "10px 16px", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                    background: m.role === "user" ? "linear-gradient(135deg, #206223, #3a7b3a)" : "rgba(255,255,255,0.08)",
                    color: "#f5fced", fontFamily: "Manrope, sans-serif", fontSize: 13, lineHeight: 1.5,
                  }}>{m.text}</div>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 16, padding: "10px 16px", background: "rgba(255,255,255,0.05)", borderRadius: 16 }}>
                <span style={{ fontFamily: "Public Sans, sans-serif", fontSize: 12, color: "rgba(245,252,237,0.3)", flex: 1 }}>Type your heart out...</span>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #206223, #3a7b3a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>↑</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: "#eff6e7", padding: "48px", marginTop: 40 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 24 }}>
          <div style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: 22, color: "#206223" }}>Nova</div>
          <div style={{ display: "flex", gap: 32, fontFamily: "Public Sans, sans-serif", fontSize: 11, fontWeight: 700, color: "#40493d", textTransform: "uppercase", letterSpacing: 2 }}>
            {["Privacy Policy", "Safety Center", "Support"].map(t => (
              <a key={t} href="#" style={{ color: "#40493d", textDecoration: "none", transition: "color 0.2s" }}
                onMouseOver={e => e.target.style.color = "#206223"}
                onMouseOut={e => e.target.style.color = "#40493d"}
              >{t}</a>
            ))}
          </div>
          <div style={{ fontFamily: "Public Sans, sans-serif", fontSize: 11, color: "#40493d", opacity: 0.5 }}>© 2026 Nova Sanctuary</div>
        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&family=Public+Sans:wght@400;500;600;700&display=swap');

        @keyframes orbPulse {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
        @keyframes orbFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-16px); }
        }
        @keyframes floatBadge1 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes floatBadge2 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes scrollHint {
          0%, 100% { opacity: 0.4; transform: scaleY(1); }
          50% { opacity: 1; transform: scaleY(1.2); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        .nova-revealed {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }
      `}</style>
    </div>
  );
}
