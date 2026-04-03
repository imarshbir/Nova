const BASE = "http://localhost:8000";

export const api = {
  // Sessions
  async createSession() {
    const r = await fetch(`${BASE}/sessions`, { method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New conversation" })
    });
    return r.json();
  },
  async getSessions() {
    const r = await fetch(`${BASE}/sessions`);
    return r.json();
  },
  async getSession(id) {
    const r = await fetch(`${BASE}/sessions/${id}`);
    return r.json();
  },
  async deleteSession(id) {
    const r = await fetch(`${BASE}/sessions/${id}`, { method: "DELETE" });
    return r.json();
  },

  // Chat
  async sendMessage(sessionId, text) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 240000); // 4 min timeout
    try {
      const r = await fetch(`${BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, text }),
        signal: controller.signal
      });
      clearTimeout(timer);
      return r.json();
    } catch (e) {
      clearTimeout(timer);
      throw e;
    }
  },

  // Voice transcription
  async transcribeAudio(blob) {
    const fd = new FormData();
    fd.append("audio", blob, "voice.webm");
    const r = await fetch(`${BASE}/transcribe`, { method: "POST", body: fd });
    return r.json();
  },

  // Report
  async getReport(sessionId) {
    const r = await fetch(`${BASE}/report/${sessionId}`);
    return r.json();
  },
  async generateShareLink(sessionId) {
    const r = await fetch(`${BASE}/report/${sessionId}/share`, { method: "POST" });
    return r.json();
  },

  // Admin
  async getStats() {
    const r = await fetch(`${BASE}/admin/stats`);
    return r.json();
  }
};
