import { useState, useEffect, useRef } from "react";

const TEAM = ["Shamu", "Harsha", "Adith"];

const COLORS = {
  blue: "#2563EB",
  navy: "#1a2332",
  green: "#16A34A",
  accent: "#E97316",
  purple: "#7C3AED",
  rose: "#E11D48",
  teal: "#0D9488",
  bg: "#F7F6F3",
  card: "#FFFFFF",
  border: "#E2E8F0",
  textSecondary: "#64748B",
};

const MEMBER_COLORS = {
  Shamu: COLORS.blue,
  Harsha: COLORS.purple,
  Adith: COLORS.teal,
};

export default function TeamTracker() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("chat");
  const [updates, setUpdates] = useState([]);
  const [projects, setProjects] = useState(["General"]);
  const [selectedProject, setSelectedProject] = useState("General");
  const [newProject, setNewProject] = useState("");
  const [showNewProject, setShowNewProject] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load data from storage
  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [updates, user]);

  async function loadData() {
    try {
      const updatesResult = await window.storage.get("team-updates", true);
      if (updatesResult) setUpdates(JSON.parse(updatesResult.value));
    } catch {}
    try {
      const projectsResult = await window.storage.get("team-projects", true);
      if (projectsResult) setProjects(JSON.parse(projectsResult.value));
    } catch {}
    setLoading(false);
  }

  async function saveUpdates(newUpdates) {
    setUpdates(newUpdates);
    try {
      await window.storage.set("team-updates", JSON.stringify(newUpdates), true);
    } catch (e) {
      console.error("Save failed:", e);
    }
  }

  async function saveProjects(newProjects) {
    setProjects(newProjects);
    try {
      await window.storage.set("team-projects", JSON.stringify(newProjects), true);
    } catch (e) {
      console.error("Save failed:", e);
    }
  }

  function sendUpdate() {
    if (!message.trim()) return;
    const update = {
      id: Date.now().toString(),
      name: user,
      text: message.trim(),
      project: selectedProject,
      timestamp: new Date().toISOString(),
    };
    const newUpdates = [...updates, update];
    saveUpdates(newUpdates);
    setMessage("");
    inputRef.current?.focus();
  }

  function addProject() {
    if (!newProject.trim()) return;
    const name = newProject.trim();
    if (!projects.includes(name)) {
      const np = [...projects, name];
      saveProjects(np);
      setSelectedProject(name);
    } else {
      setSelectedProject(name);
    }
    setNewProject("");
    setShowNewProject(false);
  }

  function deleteUpdate(id) {
    const newUpdates = updates.filter((u) => u.id !== id);
    saveUpdates(newUpdates);
  }

  async function clearAllData() {
    if (!confirm("Clear ALL updates and projects? This cannot be undone.")) return;
    setUpdates([]);
    setProjects(["General"]);
    try {
      await window.storage.set("team-updates", JSON.stringify([]), true);
      await window.storage.set("team-projects", JSON.stringify(["General"]), true);
    } catch {}
  }

  function getThisWeekUpdates() {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    return updates.filter((u) => new Date(u.timestamp) >= startOfWeek);
  }

  function formatTime(ts) {
    const d = new Date(ts);
    const now = new Date();
    const diffH = Math.floor((now - d) / 3600000);
    if (diffH < 1) return "Just now";
    if (diffH < 24) return `${diffH}h ago`;
    if (diffH < 48) return "Yesterday";
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function formatTimeFull(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }

  // ========== LOGIN SCREEN ==========
  if (!user) {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <div style={{ textAlign: "center", maxWidth: 400, padding: 32 }}>
          <div style={{ width: 64, height: 64, background: COLORS.navy, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 28 }}>
            💬
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: COLORS.navy, marginBottom: 6 }}>Team Updates</h1>
          <p style={{ color: COLORS.textSecondary, fontSize: 14, marginBottom: 28 }}>Text your updates. Reports compile automatically.</p>
          <p style={{ color: COLORS.navy, fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Who are you?</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {TEAM.map((name) => (
              <button
                key={name}
                onClick={() => setUser(name)}
                style={{
                  padding: "14px 24px",
                  borderRadius: 12,
                  border: `2px solid ${COLORS.border}`,
                  background: COLORS.card,
                  fontSize: 16,
                  fontWeight: 600,
                  color: COLORS.navy,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  fontFamily: "inherit",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
                onMouseEnter={(e) => { e.target.style.borderColor = MEMBER_COLORS[name]; e.target.style.background = "#F8FAFC"; }}
                onMouseLeave={(e) => { e.target.style.borderColor = COLORS.border; e.target.style.background = COLORS.card; }}
              >
                <span style={{ width: 36, height: 36, borderRadius: "50%", background: MEMBER_COLORS[name], color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
                  {name[0]}
                </span>
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <p style={{ color: COLORS.textSecondary }}>Loading...</p>
      </div>
    );
  }

  const myUpdates = updates.filter((u) => u.name === user);
  const weekUpdates = getThisWeekUpdates();
  const weekProjects = [...new Set(weekUpdates.map((u) => u.project))];

  // ========== MAIN APP ==========
  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, fontFamily: "'DM Sans', system-ui, sans-serif", display: "flex", flexDirection: "column" }}>
      {/* HEADER */}
      <div style={{ background: COLORS.navy, padding: "14px 20px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 700, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 32, height: 32, borderRadius: "50%", background: MEMBER_COLORS[user], color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700 }}>
              {user[0]}
            </span>
            <span style={{ color: "#fff", fontWeight: 600, fontSize: 15 }}>{user}</span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {["chat", "report"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                style={{
                  padding: "6px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: view === v ? "rgba(255,255,255,0.2)" : "transparent",
                  color: view === v ? "#fff" : "rgba(255,255,255,0.5)",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {v === "chat" ? "💬 Updates" : "📊 Report"}
              </button>
            ))}
            <button
              onClick={() => setUser(null)}
              style={{ padding: "6px 10px", borderRadius: 8, border: "none", background: "transparent", color: "rgba(255,255,255,0.4)", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}
            >
              Switch
            </button>
          </div>
        </div>
      </div>

      {/* CHAT VIEW */}
      {view === "chat" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", maxWidth: 700, margin: "0 auto", width: "100%" }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 8px" }}>
            {/* Welcome */}
            <div style={{ textAlign: "center", padding: "20px 0 16px" }}>
              <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "14px 20px", display: "inline-block" }}>
                <p style={{ fontSize: 13, color: COLORS.textSecondary }}>
                  Hey {user} 👋 Just text your updates here. Mention the project and what you did.
                </p>
              </div>
            </div>

            {myUpdates.map((u) => (
              <div key={u.id} style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
                <div style={{ maxWidth: "80%", position: "relative" }}>
                  <div
                    style={{
                      background: MEMBER_COLORS[user],
                      color: "#fff",
                      padding: "10px 14px",
                      borderRadius: "14px 14px 4px 14px",
                      fontSize: 14,
                      lineHeight: 1.5,
                    }}
                  >
                    <span style={{ opacity: 0.7, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 3 }}>
                      {u.project}
                    </span>
                    {u.text}
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8, marginTop: 3 }}>
                    <span style={{ fontSize: 11, color: COLORS.textSecondary }}>{formatTime(u.timestamp)}</span>
                    <button
                      onClick={() => deleteUpdate(u.id)}
                      style={{ background: "none", border: "none", color: "#ccc", fontSize: 11, cursor: "pointer", padding: 0, fontFamily: "inherit" }}
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Project selector + Input */}
          <div style={{ padding: "8px 16px 16px", borderTop: `1px solid ${COLORS.border}`, background: COLORS.card }}>
            {/* Project pills */}
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 11, color: COLORS.textSecondary, fontWeight: 600, marginRight: 2 }}>Project:</span>
              {projects.map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedProject(p)}
                  style={{
                    padding: "3px 10px",
                    borderRadius: 12,
                    border: `1.5px solid ${selectedProject === p ? COLORS.blue : COLORS.border}`,
                    background: selectedProject === p ? "#EFF6FF" : COLORS.card,
                    color: selectedProject === p ? COLORS.blue : COLORS.textSecondary,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  {p}
                </button>
              ))}
              {!showNewProject ? (
                <button
                  onClick={() => setShowNewProject(true)}
                  style={{ padding: "3px 8px", borderRadius: 12, border: `1.5px dashed ${COLORS.border}`, background: "transparent", color: COLORS.textSecondary, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}
                >
                  + New
                </button>
              ) : (
                <div style={{ display: "flex", gap: 4 }}>
                  <input
                    value={newProject}
                    onChange={(e) => setNewProject(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addProject()}
                    placeholder="Project name"
                    autoFocus
                    style={{ padding: "3px 8px", borderRadius: 8, border: `1.5px solid ${COLORS.blue}`, fontSize: 12, width: 120, outline: "none", fontFamily: "inherit" }}
                  />
                  <button onClick={addProject} style={{ padding: "3px 8px", borderRadius: 8, border: "none", background: COLORS.blue, color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                    Add
                  </button>
                  <button onClick={() => { setShowNewProject(false); setNewProject(""); }} style={{ padding: "3px 6px", border: "none", background: "transparent", color: COLORS.textSecondary, fontSize: 14, cursor: "pointer" }}>
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* Message input */}
            <div style={{ display: "flex", gap: 8 }}>
              <input
                ref={inputRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendUpdate()}
                placeholder={`What did you work on? (${selectedProject})`}
                style={{
                  flex: 1,
                  padding: "12px 16px",
                  borderRadius: 12,
                  border: `1.5px solid ${COLORS.border}`,
                  fontSize: 14,
                  outline: "none",
                  fontFamily: "inherit",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = COLORS.blue)}
                onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
              />
              <button
                onClick={sendUpdate}
                disabled={!message.trim()}
                style={{
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: "none",
                  background: message.trim() ? COLORS.blue : COLORS.border,
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: message.trim() ? "pointer" : "default",
                  fontFamily: "inherit",
                  transition: "background 0.2s",
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REPORT VIEW */}
      {view === "report" && (
        <div style={{ flex: 1, maxWidth: 700, margin: "0 auto", width: "100%", padding: 16 }}>
          <div style={{ background: COLORS.card, borderRadius: 14, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
            {/* Report header */}
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${COLORS.border}` }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.navy, marginBottom: 4 }}>📊 Weekly Team Report</h2>
              <p style={{ fontSize: 13, color: COLORS.textSecondary }}>
                Week of {new Date(Date.now() - new Date().getDay() * 86400000).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                {" · "}{weekUpdates.length} update{weekUpdates.length !== 1 ? "s" : ""} across {weekProjects.length} project{weekProjects.length !== 1 ? "s" : ""}
              </p>
            </div>

            {weekUpdates.length === 0 ? (
              <div style={{ padding: 40, textAlign: "center", color: COLORS.textSecondary, fontSize: 14 }}>
                No updates this week yet. Start logging!
              </div>
            ) : (
              <div style={{ padding: "16px 24px" }}>
                {weekProjects.map((project) => {
                  const projectUpdates = weekUpdates.filter((u) => u.project === project);
                  const members = [...new Set(projectUpdates.map((u) => u.name))];
                  return (
                    <div key={project} style={{ marginBottom: 24 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, paddingBottom: 6, borderBottom: `2px solid ${COLORS.border}` }}>
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS.blue, flexShrink: 0 }} />
                        <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy }}>{project}</span>
                        <span style={{ fontSize: 12, color: COLORS.textSecondary, marginLeft: "auto" }}>{projectUpdates.length} update{projectUpdates.length !== 1 ? "s" : ""}</span>
                      </div>

                      {members.map((name) => {
                        const memberUpdates = projectUpdates.filter((u) => u.name === name);
                        return (
                          <div key={name} style={{ marginBottom: 12, paddingLeft: 16 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                              <span style={{ width: 24, height: 24, borderRadius: "50%", background: MEMBER_COLORS[name], color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>
                                {name[0]}
                              </span>
                              <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy }}>{name}</span>
                            </div>
                            {memberUpdates.map((u) => (
                              <div key={u.id} style={{ display: "flex", gap: 8, paddingLeft: 32, marginBottom: 4 }}>
                                <span style={{ color: COLORS.textSecondary, fontSize: 12, flexShrink: 0, minWidth: 90 }}>{formatTimeFull(u.timestamp)}</span>
                                <span style={{ fontSize: 13.5, color: COLORS.navy, lineHeight: 1.5 }}>{u.text}</span>
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}

            {/* All projects overview */}
            <div style={{ padding: "16px 24px", borderTop: `1px solid ${COLORS.border}`, background: "#FAFAFA" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, marginBottom: 10 }}>📁 All Projects ({projects.length})</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {projects.map((p) => {
                  const count = updates.filter((u) => u.project === p).length;
                  const thisWeek = weekUpdates.filter((u) => u.project === p).length;
                  return (
                    <div key={p} style={{ padding: "6px 12px", borderRadius: 8, background: COLORS.card, border: `1px solid ${COLORS.border}`, fontSize: 12 }}>
                      <span style={{ fontWeight: 700, color: COLORS.navy }}>{p}</span>
                      <span style={{ color: COLORS.textSecondary, marginLeft: 6 }}>{count} total</span>
                      {thisWeek > 0 && <span style={{ color: COLORS.green, marginLeft: 4, fontWeight: 700 }}>· {thisWeek} this week</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div style={{ padding: "12px 24px", borderTop: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <button
                onClick={clearAllData}
                style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "transparent", color: COLORS.textSecondary, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}
              >
                🗑 Clear All Data
              </button>
              <span style={{ fontSize: 11, color: COLORS.textSecondary }}>
                Last update: {updates.length > 0 ? formatTime(updates[updates.length - 1].timestamp) : "—"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
