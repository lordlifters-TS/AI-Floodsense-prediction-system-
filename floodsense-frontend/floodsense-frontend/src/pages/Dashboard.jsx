import { useState, useEffect, useRef, useCallback } from "react";

// ─── AUTH GATE ────────────────────────────────────────────────────────────────
const USERS_KEY = "floodsense_users";
const SESSION_KEY = "floodsense_session";

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
}
function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function AuthGate({ children }) {
  const [session, setSession] = useState(() => getSession());
  const [mode, setMode]       = useState("signin"); // "signin" | "signup"
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [particles]             = useState(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1 + Math.random() * 2,
      dur: 6 + Math.random() * 10,
      delay: Math.random() * 8,
    }))
  );

  if (session) {
    return (
      <>
        {children}
        {/* Logout button injected into top-right corner */}
        <div style={{
          position: "fixed", top: 10, right: 160, zIndex: 99999,
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span style={{ fontSize: 9, color: "#2525d6", fontFamily: "monospace" }}>
            👤 {session.name}
          </span>
          <button
            onClick={() => { clearSession(); setSession(null); setEmail(""); setPassword(""); setError(""); }}
            style={{
              background: "#ff2d5514", border: "1px solid #ff2d5544",
              borderRadius: 6, padding: "3px 10px", color: "#ff2d55",
              fontSize: 9, fontWeight: 800, cursor: "pointer", letterSpacing: 1,
            }}
          >LOGOUT</button>
        </div>
      </>
    );
  }

  const handleSubmit = () => {
    setError(""); setSuccess("");
    if (!email.trim() || !password.trim()) { setError("Please fill in all fields."); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError("Enter a valid email address."); return; }

    setLoading(true);
    setTimeout(() => {
      const users = getUsers();

      if (mode === "signup") {
        if (!name.trim()) { setError("Full name is required."); setLoading(false); return; }
        if (password.length < 6) { setError("Password must be at least 6 characters."); setLoading(false); return; }
        if (password !== confirm) { setError("Passwords do not match."); setLoading(false); return; }
        if (users.find(u => u.email === email.toLowerCase())) { setError("An account with this email already exists."); setLoading(false); return; }
        const newUser = { name: name.trim(), email: email.toLowerCase(), password };
        saveUsers([...users, newUser]);
        setSuccess("Account created! Signing you in…");
        setTimeout(() => { saveSession(newUser); setSession(newUser); }, 900);
      } else {
        const user = users.find(u => u.email === email.toLowerCase() && u.password === password);
        if (!user) { setError("Invalid email or password."); setLoading(false); return; }
        saveSession(user); setSession(user);
      }
      setLoading(false);
    }, 600);
  };

  const switchMode = (m) => { setMode(m); setError(""); setSuccess(""); setName(""); setConfirm(""); };

  return (
    <div style={{
      minHeight: "100vh", background: "#2222ca",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Syne', sans-serif", position: "relative", overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=JetBrains+Mono:wght@400;700&display=swap');
        @keyframes authFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
        @keyframes authFadeIn { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes authPulse { 0%,100%{opacity:0.15} 50%{opacity:0.45} }
        @keyframes authSpin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes authRing { 0%{transform:scale(1);opacity:0.5} 100%{transform:scale(2.2);opacity:0} }
        *{box-sizing:border-box;margin:0;padding:0;}
        .auth-input { transition: border-color 0.2s, box-shadow 0.2s; }
        .auth-input:focus { border-color: #0066ff !important; box-shadow: 0 0 0 2px #0044ff22 !important; outline: none; }
        .auth-tab:hover { background: #0a0a18 !important; }
        .auth-btn-main:hover:not(:disabled) { background: linear-gradient(135deg,#0055ee,#00bbff) !important; transform: translateY(-1px); box-shadow: 0 8px 30px #0044ff44 !important; }
        .auth-btn-main:disabled { opacity: 0.5; cursor: not-allowed; }
        .auth-link:hover { color: #0af !important; text-decoration: underline; }
        ::-webkit-scrollbar{width:3px}
      `}</style>

      {/* Animated background particles */}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        {particles.map(p => (
          <circle key={p.id}
            cx={`${p.x}%`} cy={`${p.y}%`} r={p.size}
            fill="#28f032" opacity="0.25"
            style={{ animation: `authFloat ${p.dur}s ${p.delay}s ease-in-out infinite` }}
          />
        ))}
        {/* Grid lines */}
        {[...Array(8)].map((_,i) => <line key={`v${i}`} x1={`${(i+1)*12.5}%`} y1="0" x2={`${(i+1)*12.5}%`} y2="100%" stroke="#0c0d18" strokeWidth="1"/>)}
        {[...Array(6)].map((_,i) => <line key={`h${i}`} x1="0" y1={`${(i+1)*16.6}%`} x2="100%" y2={`${(i+1)*16.6}%`} stroke="#0c0d18" strokeWidth="1"/>)}
      </svg>

      {/* Glow blobs */}
      <div style={{ position:"absolute", top:"15%", left:"20%", width:320, height:320, borderRadius:"50%", background:"radial-gradient(circle,#0044ff18,transparent 70%)", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", bottom:"20%", right:"18%", width:260, height:260, borderRadius:"50%", background:"radial-gradient(circle,#0088ff14,transparent 70%)", pointerEvents:"none" }}/>

      {/* Auth card */}
      <div style={{
        width: 420, borderRadius: 20,
        background: "linear-gradient(160deg,#09091a,#07070f)",
        border: "1px solid #8080db",
        boxShadow: "0 30px 80px #000c, 0 0 0 1px #0044ff18",
        animation: "authFadeIn 0.5s ease",
        overflow: "hidden", position: "relative", zIndex: 10,
      }}>

        {/* Top accent bar */}
        <div style={{ height: 3, background: "linear-gradient(90deg,#0033cc,#0099ff,#00ccff,#0099ff,#0033cc)" }}/>

        {/* Logo area */}
        <div style={{ padding: "28px 32px 20px", textAlign: "center" }}>
          <div style={{ position: "relative", display: "inline-block", marginBottom: 14 }}>
            <div style={{ width: 62, height: 62, borderRadius: 18, background: "linear-gradient(135deg,#0040ff,#00aaff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, boxShadow: "0 0 30px #0044ff55", margin: "0 auto" }}>🌊</div>
            <div style={{ position: "absolute", inset: -6, borderRadius: 24, border: "1px solid #0044ff33", animation: "authRing 3s infinite" }}/>
          </div>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 22, letterSpacing: -0.5 }}>
            FloodSense <span style={{ color: "#0088ff" }}>AI</span>
          </div>
          <div style={{ color: "#2a2a4a", fontSize: 9, letterSpacing: 3, marginTop: 3 }}>KENYA EARLY WARNING SYSTEM</div>
        </div>

        {/* Tab switcher */}
        <div style={{ display: "flex", margin: "0 32px 22px", background: "#b3db21", borderRadius: 10, padding: 3, border: "1px solid #1a1a2a" }}>
          {[["signin","Sign In"],["signup","Sign Up"]].map(([m, label]) => (
            <button key={m} className="auth-tab" onClick={() => switchMode(m)} style={{
              flex: 1, padding: "8px", borderRadius: 8, border: "none", cursor: "pointer",
              background: mode === m ? "linear-gradient(135deg,#0a0a1f,#0d0d2a)" : "transparent",
              color: mode === m ? "#fff" : "#3a3a5a",
              fontSize: 12, fontWeight: 800, letterSpacing: 0.5,
              boxShadow: mode === m ? "0 2px 10px #00000044, 0 0 0 1px #0044ff33" : "none",
              transition: "all 0.2s",
            }}>{label}</button>
          ))}
        </div>

        {/* Form */}
        <div style={{ padding: "0 32px 28px", display: "flex", flexDirection: "column", gap: 12 }}>

          {mode === "signup" && (
            <div>
              <label style={{ color: "#3a3a5a", fontSize: 10, fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 6 }}>FULL NAME</label>
              <input className="auth-input" value={name} onChange={e => { setName(e.target.value); setError(""); }}
                placeholder="Jane Wanjiku" autoComplete="name"
                style={{ width: "100%", background: "#0a0a14", border: "1px solid #1a1a2a", borderRadius: 10, padding: "11px 14px", color: "#e0e0e0", fontSize: 12, fontFamily: "monospace" }}
              />
            </div>
          )}

          <div>
            <label style={{ color: "#3a3a5a", fontSize: 10, fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 6 }}>EMAIL ADDRESS</label>
            <input className="auth-input" value={email} onChange={e => { setEmail(e.target.value); setError(""); }}
              placeholder="you@example.com" type="email" autoComplete="email"
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              style={{ width: "100%", background: "#9898f8", border: "1px solid #1a1a2a", borderRadius: 10, padding: "11px 14px", color: "#e0e0e0", fontSize: 12, fontFamily: "monospace" }}
            />
          </div>

          <div>
            <label style={{ color: "#3a3a5a", fontSize: 10, fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 6 }}>PASSWORD</label>
            <div style={{ position: "relative" }}>
              <input className="auth-input" value={password} onChange={e => { setPassword(e.target.value); setError(""); }}
                placeholder={mode === "signup" ? "Min. 6 characters" : "Enter password"}
                type={showPass ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"}
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
                style={{ width: "100%", background: "#0a0a14", border: "1px solid #1a1a2a", borderRadius: 10, padding: "11px 42px 11px 14px", color: "#e0e0e0", fontSize: 12, fontFamily: "monospace" }}
              />
              <button onClick={() => setShowPass(s => !s)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#3a3a5a", fontSize: 14 }}>
                {showPass ? "🙈" : "👁"}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <div>
              <label style={{ color: "#3a3a5a", fontSize: 10, fontWeight: 700, letterSpacing: 1, display: "block", marginBottom: 6 }}>CONFIRM PASSWORD</label>
              <input className="auth-input" value={confirm} onChange={e => { setConfirm(e.target.value); setError(""); }}
                placeholder="Repeat password" type={showPass ? "text" : "password"}
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
                style={{ width: "100%", background: "#0a0a14", border: "1px solid #1a1a2a", borderRadius: 10, padding: "11px 14px", color: "#e0e0e0", fontSize: 12, fontFamily: "monospace" }}
              />
            </div>
          )}

          {/* Error / success */}
          {error && (
            <div style={{ background: "#ff2d5512", border: "1px solid #ff2d5533", borderRadius: 8, padding: "8px 12px", color: "#ff6680", fontSize: 11, display: "flex", gap: 6, alignItems: "center" }}>
              <span>⚠️</span> {error}
            </div>
          )}
          {success && (
            <div style={{ background: "#30d15812", border: "1px solid #30d15833", borderRadius: 8, padding: "8px 12px", color: "#30d158", fontSize: 11, display: "flex", gap: 6, alignItems: "center" }}>
              <span>✅</span> {success}
            </div>
          )}

          {/* Submit button */}
          <button className="auth-btn-main" onClick={handleSubmit} disabled={loading}
            style={{
              marginTop: 4, padding: "13px", borderRadius: 12, border: "none", cursor: "pointer",
              background: "linear-gradient(135deg,#0044cc,#0099ff)",
              color: "#fff", fontSize: 13, fontWeight: 800, letterSpacing: 0.5,
              boxShadow: "0 4px 20px #0044ff33", transition: "all 0.2s",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
            {loading
              ? <><span style={{ width: 14, height: 14, border: "2px solid #fff4", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "authSpin 0.7s linear infinite" }}/> Processing…</>
              : mode === "signin" ? "🔐 Sign In to Dashboard" : "🚀 Create Account"
            }
          </button>

          {/* Switch mode link */}
          <div style={{ textAlign: "center", marginTop: 4 }}>
            {mode === "signin"
              ? <span style={{ color: "#2a2a4a", fontSize: 11 }}>Don't have an account? <span className="auth-link" onClick={() => switchMode("signup")} style={{ color: "#0077cc", cursor: "pointer", fontWeight: 700 }}>Sign Up</span></span>
              : <span style={{ color: "#2a2a4a", fontSize: 11 }}>Already have an account? <span className="auth-link" onClick={() => switchMode("signin")} style={{ color: "#0077cc", cursor: "pointer", fontWeight: 700 }}>Sign In</span></span>
            }
          </div>

          {/* Demo shortcut */}
          <div style={{ textAlign: "center", borderTop: "1px solid #0f0f1a", paddingTop: 14, marginTop: 2 }}>
            <div style={{ color: "#1a1a2a", fontSize: 9, letterSpacing: 1, marginBottom: 8 }}>QUICK DEMO ACCESS</div>
            <button onClick={() => {
              const demo = { name: "Demo Operator", email: "demo@floodsense.ke", password: "demo123" };
              const users = getUsers();
              if (!users.find(u => u.email === demo.email)) saveUsers([...users, demo]);
              saveSession(demo); setSession(demo);
            }} style={{
              background: "#0a0a14", border: "1px solid #1a1a2a", borderRadius: 8,
              padding: "7px 20px", color: "#3a3a5a", fontSize: 10, cursor: "pointer",
              fontFamily: "monospace", fontWeight: 700, letterSpacing: 0.5,
              transition: "all 0.2s",
            }}>⚡ Enter as Demo Operator</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── BACKEND URL ──────────────────────────────────────────────────────────────
const API = "http://localhost:8000";

// ─── Static ward metadata (coords never come from DB) ────────────────────────
const WARDS = [
  { id:"W1", name:"Budalang'i",  county:"Busia",      lat:0.13,  lng:34.06, base:0.82, pop:45000 },
  { id:"W2", name:"Kano Plains", county:"Kisumu",     lat:-0.07, lng:34.87, base:0.65, pop:38000 },
  { id:"W3", name:"Tana Delta",  county:"Tana River", lat:-2.53, lng:40.12, base:0.58, pop:29000 },
  { id:"W4", name:"Nyando",      county:"Kisumu",     lat:-0.25, lng:35.02, base:0.78, pop:52000 },
  { id:"W5", name:"Bunyala",     county:"Busia",      lat:0.22,  lng:34.01, base:0.60, pop:31000 },
  { id:"W6", name:"Sio Port",    county:"Busia",      lat:0.28,  lng:33.98, base:0.45, pop:18000 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function risk(p) {
  if (p >= 0.75) return { label:"CRITICAL", color:"#ff2d55", bg:"rgba(255,45,85,0.12)"  };
  if (p >= 0.55) return { label:"HIGH",     color:"#ff9500", bg:"rgba(255,149,0,0.12)"  };
  if (p >= 0.35) return { label:"MODERATE", color:"#ffd60a", bg:"rgba(255,214,10,0.12)" };
  return               { label:"LOW",      color:"#30d158", bg:"rgba(48,209,88,0.12)"  };
}

function localPredict(s) {
  const z = -2.1 + 0.035*s.rain + 0.18*s.river + 0.25*s.soil*10 - 0.22*s.drain*10 + 0.15*s.urban*10;
  return Math.min(0.98, Math.max(0.02, 1 / (1 + Math.exp(-z))));
}

function makeSensor(ward, tick) {
  const sin = Math.sin(tick * 0.07 + ward.base * 8);
  const n   = () => (Math.random() - 0.5) * 0.08;
  return {
    rain:  Math.max(0, 38 + sin*32 + ward.base*22 + Math.random()*12),
    river: Math.max(0.3, 3.2 + sin*2.8 + ward.base*1.8 + n()),
    soil:  Math.min(1, Math.max(0, 0.5 + sin*0.28 + ward.base*0.22 + n())),
    drain: Math.min(1, Math.max(0.05, 0.72 - ward.base*0.35 + n())),
    urban: 0.28 + ward.base*0.22,
  };
}

// Kenya projection
const MW = 520, MH = 340;
const proj = (lat, lng) => ({
  x: ((lng - 33.9) / 8) * MW,
  y: ((4.6 - lat)  / 9.3) * MH,
});

// ─── API calls ────────────────────────────────────────────────────────────────
const get  = (path) => fetch(`${API}${path}`).then(r => { if (!r.ok) throw new Error(); return r.json(); });
const post = (path, body) => fetch(`${API}${path}`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body) }).then(r => { if (!r.ok) throw new Error(); return r.json(); });
const patch = (path, body) => fetch(`${API}${path}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body) }).then(r => r.json());

// ─── Claude AI API call ───────────────────────────────────────────────────────
async function callClaude(messages, systemPrompt) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    }),
  });
  const data = await response.json();
  return data.content?.map(c => c.text || "").join("") || "No response.";
}

// ─── AI Panel Component ───────────────────────────────────────────────────────
function AIPanel({ probs, sens, sel, online, tick }) {
  const [open, setOpen]         = useState(false);
  const [tab, setTab]           = useState("chat"); // "chat" | "messages"
  const [chatHistory, setChatHistory] = useState([
    { role: "assistant", content: "👋 I'm your FloodSense AI analyst. I have full awareness of all 6 ward sensors in real time. Ask me about flood risks, evacuation priorities, or what actions to take right now." }
  ]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [msgTarget, setMsgTarget] = useState("ALL");
  const [msgText, setMsgText]   = useState("");
  const [msgType, setMsgType]   = useState("ALERT"); // ALERT | INFO | EVACUATION
  const [messages, setMessages] = useState([]);
  const [msgSending, setMsgSending] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  const buildContext = () => {
    const wardData = WARDS.map(w => {
      const p = probs[w.id] || 0;
      const s = sens[w.id] || {};
      const r = risk(p);
      return `${w.name} (${w.county}, pop ${(w.pop/1000).toFixed(0)}K): ${Math.round(p*100)}% flood risk [${r.label}] | Rain: ${s.rain?.toFixed(1)||"N/A"}mm/h, River: ${s.river?.toFixed(2)||"N/A"}m, Soil: ${((s.soil||0)*100).toFixed(0)}%, Drainage: ${((s.drain||0)*100).toFixed(0)}%`;
    }).join("\n");
    const selectedWard = WARDS.find(w => w.id === sel);
    const sp = probs[sel] || 0;
    return `You are FloodSense AI, an expert flood risk analyst for Kenya's Early Warning System. Current dashboard state (T+${tick}):

LIVE WARD DATA:
${wardData}

Currently selected ward: ${selectedWard?.name} (${Math.round(sp*100)}% risk)
Backend status: ${online ? "LIVE (FastAPI + ML)" : "OFFLINE (Local ML)"}

Provide concise, actionable analysis. Use specific data from the readings above. Format with clear sections when helpful. Be direct and authoritative.`;
  };

  const sendChat = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    const newHistory = [...chatHistory, { role: "user", content: userMsg }];
    setChatHistory(newHistory);
    setLoading(true);
    try {
      const apiMessages = newHistory
        .filter(m => m.role !== "system")
        .map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }));
      const reply = await callClaude(apiMessages, buildContext());
      setChatHistory(h => [...h, { role: "assistant", content: reply }]);
    } catch (e) {
      setChatHistory(h => [...h, { role: "assistant", content: "⚠️ Could not reach Claude API. Check your connection." }]);
    }
    setLoading(false);
  };

  const quickPrompts = [
    "Which ward needs evacuation NOW?",
    "Summarize all ward risks",
    "Recommend resource deployment",
    "Predict next 2 hours",
  ];

  const sendMessage = () => {
    if (!msgText.trim()) return;
    setMsgSending(true);
    setTimeout(() => {
      const targetLabel = msgTarget === "ALL" ? "All Wards" : WARDS.find(w => w.id === msgTarget)?.name;
      setMessages(prev => [{
        id: Date.now(),
        target: targetLabel,
        type: msgType,
        text: msgText,
        time: new Date().toLocaleTimeString(),
        sent: true,
      }, ...prev]);
      setMsgText("");
      setMsgSending(false);
    }, 800);
  };

  const msgTypeColor = { ALERT: "#ff2d55", INFO: "#0088ff", EVACUATION: "#ff9500" };
  const criticalCount = Object.values(probs).filter(p => p >= 0.75).length;

  return (
    <>
      <style>{`
        @keyframes aiPulse { 0%,100%{box-shadow:0 0 0 0 rgba(0,136,255,0.4)} 50%{box-shadow:0 0 0 8px rgba(0,136,255,0)} }
        @keyframes aiSlideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes typingDot { 0%,80%,100%{opacity:0.2;transform:scale(0.8)} 40%{opacity:1;transform:scale(1)} }
        .ai-msg-bubble { animation: aiSlideIn 0.25s ease; }
        .typing-dot:nth-child(1){animation:typingDot 1.2s 0s infinite}
        .typing-dot:nth-child(2){animation:typingDot 1.2s 0.2s infinite}
        .typing-dot:nth-child(3){animation:typingDot 1.2s 0.4s infinite}
        .ai-quick-btn:hover{background:#0044cc44!important;border-color:#0088ff!important;color:#0af!important}
        .ai-send-btn:hover{background:linear-gradient(135deg,#0055ee,#00aaff)!important}
      `}</style>

      {/* Floating AI button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 9999,
          width: 54, height: 54, borderRadius: "50%",
          background: "linear-gradient(135deg,#0033cc,#0099ff)",
          border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22, boxShadow: "0 4px 24px #0066ff44",
          animation: "aiPulse 2.5s infinite",
          transition: "transform 0.2s",
          transform: open ? "rotate(45deg) scale(0.9)" : "scale(1)",
        }}
        title="FloodSense AI Assistant"
      >
        {open ? "✕" : "🤖"}
      </button>

      {/* Badge for critical */}
      {!open && criticalCount > 0 && (
        <div style={{
          position: "fixed", bottom: 68, right: 22, zIndex: 10000,
          background: "#ff2d55", color: "#fff", borderRadius: "50%",
          width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 9, fontWeight: 800,
        }}>{criticalCount}</div>
      )}

      {/* AI Panel Drawer */}
      {open && (
        <div style={{
          position: "fixed", bottom: 90, right: 24, zIndex: 9998,
          width: 400, height: 580, borderRadius: 16,
          background: "#06060f", border: "1px solid #1a1a2a",
          boxShadow: "0 20px 60px #000a, 0 0 0 1px #0044ff22",
          display: "flex", flexDirection: "column",
          animation: "aiSlideIn 0.3s ease",
          overflow: "hidden",
        }}>
          {/* Panel header */}
          <div style={{
            background: "linear-gradient(90deg,#08081a,#0a0a1f)",
            borderBottom: "1px solid #1a1a2a",
            padding: "12px 16px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 10,
                background: "linear-gradient(135deg,#0040ff,#00aaff)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, boxShadow: "0 0 15px #0040ff66",
              }}>🤖</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 800, fontSize: 13 }}>FloodSense <span style={{ color: "#0088ff" }}>AI</span></div>
                <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 1.5 }}>INTELLIGENT ANALYST</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {/* Tab switcher */}
              {[["chat","💬 Chat"],["messages","📡 Broadcast"]].map(([t, label]) => (
                <button key={t} onClick={() => setTab(t)} style={{
                  background: tab === t ? "#0044cc22" : "transparent",
                  border: `1px solid ${tab === t ? "#0066ff" : "#1a1a2a"}`,
                  borderRadius: 6, padding: "4px 10px",
                  color: tab === t ? "#0088ff" : "#444",
                  fontSize: 9, fontWeight: 700, cursor: "pointer",
                  letterSpacing: 0.5,
                }}>{label}</button>
              ))}
            </div>
          </div>

          {/* ── CHAT TAB ── */}
          {tab === "chat" && (
            <>
              {/* Chat messages */}
              <div style={{ flex: 1, overflow: "auto", padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
                {chatHistory.map((msg, i) => (
                  <div key={i} className="ai-msg-bubble" style={{
                    display: "flex",
                    justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                  }}>
                    {msg.role === "assistant" && (
                      <div style={{
                        width: 22, height: 22, borderRadius: 8, flexShrink: 0,
                        background: "linear-gradient(135deg,#0040ff,#00aaff)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 11, marginRight: 8, marginTop: 2,
                      }}>🤖</div>
                    )}
                    <div style={{
                      maxWidth: "80%",
                      background: msg.role === "user" ? "linear-gradient(135deg,#0033bb,#0066ee)" : "#0c0c1a",
                      border: `1px solid ${msg.role === "user" ? "#0055cc" : "#1a1a2a"}`,
                      borderRadius: msg.role === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                      padding: "8px 12px",
                      color: msg.role === "user" ? "#e8f0ff" : "#ccc",
                      fontSize: 11, lineHeight: 1.5,
                      whiteSpace: "pre-wrap",
                    }}>{msg.content}</div>
                  </div>
                ))}
                {loading && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 22, height: 22, borderRadius: 8, background: "linear-gradient(135deg,#0040ff,#00aaff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>🤖</div>
                    <div style={{ background: "#0c0c1a", border: "1px solid #1a1a2a", borderRadius: "12px 12px 12px 2px", padding: "10px 14px", display: "flex", gap: 4, alignItems: "center" }}>
                      {[0,1,2].map(i => (
                        <div key={i} className="typing-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#0088ff" }}/>
                      ))}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef}/>
              </div>

              {/* Quick prompts */}
              <div style={{ padding: "6px 14px", display: "flex", flexWrap: "wrap", gap: 5 }}>
                {quickPrompts.map((q, i) => (
                  <button key={i} className="ai-quick-btn" onClick={() => { setInput(q); }}
                    style={{
                      background: "#08080f", border: "1px solid #1a1a2a",
                      borderRadius: 6, padding: "4px 9px",
                      color: "#3a3a5a", fontSize: 9, cursor: "pointer",
                      fontFamily: "monospace", transition: "all 0.15s",
                    }}>{q}</button>
                ))}
              </div>

              {/* Input bar */}
              <div style={{
                borderTop: "1px solid #1a1a2a", padding: "10px 14px",
                display: "flex", gap: 8, alignItems: "flex-end",
              }}>
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); } }}
                  placeholder="Ask about flood risks, evacuation plans, sensor data…"
                  rows={2}
                  style={{
                    flex: 1, background: "#0a0a14", border: "1px solid #1a1a22",
                    borderRadius: 8, padding: "8px 12px", color: "#e0e0e0",
                    fontSize: 11, outline: "none", fontFamily: "monospace",
                    resize: "none", lineHeight: 1.4,
                  }}
                />
                <button
                  onClick={sendChat}
                  disabled={loading || !input.trim()}
                  className="ai-send-btn"
                  style={{
                    background: "linear-gradient(135deg,#0044cc,#0088ff)",
                    border: "none", borderRadius: 8, padding: "10px 14px",
                    color: "#fff", fontSize: 16, cursor: loading ? "not-allowed" : "pointer",
                    opacity: (loading || !input.trim()) ? 0.4 : 1,
                    transition: "all 0.15s", flexShrink: 0,
                  }}>↑</button>
              </div>
            </>
          )}

          {/* ── BROADCAST MESSAGES TAB ── */}
          {tab === "messages" && (
            <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              {/* Compose area */}
              <div style={{ padding: "12px 14px", borderBottom: "1px solid #1a1a2a", background: "#08080f" }}>
                <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 10 }}>COMPOSE BROADCAST MESSAGE</div>

                {/* Target selector */}
                <div style={{ marginBottom: 8 }}>
                  <div style={{ color: "#333", fontSize: 9, marginBottom: 5 }}>Target Zone</div>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                    {[["ALL", "All Wards"], ...WARDS.map(w => [w.id, w.name])].map(([id, name]) => (
                      <button key={id} onClick={() => setMsgTarget(id)} style={{
                        background: msgTarget === id ? "#0044cc22" : "transparent",
                        border: `1px solid ${msgTarget === id ? "#0066ff" : "#1a1a2a"}`,
                        borderRadius: 5, padding: "3px 8px",
                        color: msgTarget === id ? "#0088ff" : "#444",
                        fontSize: 9, cursor: "pointer", fontWeight: 700,
                      }}>{name}</button>
                    ))}
                  </div>
                </div>

                {/* Message type */}
                <div style={{ marginBottom: 8 }}>
                  <div style={{ color: "#333", fontSize: 9, marginBottom: 5 }}>Message Type</div>
                  <div style={{ display: "flex", gap: 5 }}>
                    {["ALERT","INFO","EVACUATION"].map(t => (
                      <button key={t} onClick={() => setMsgType(t)} style={{
                        background: msgType === t ? `${msgTypeColor[t]}18` : "transparent",
                        border: `1px solid ${msgType === t ? msgTypeColor[t] : "#1a1a2a"}`,
                        borderRadius: 5, padding: "3px 10px",
                        color: msgType === t ? msgTypeColor[t] : "#444",
                        fontSize: 9, cursor: "pointer", fontWeight: 800, letterSpacing: 0.5,
                      }}>{t}</button>
                    ))}
                  </div>
                </div>

                {/* Message text */}
                <textarea
                  value={msgText}
                  onChange={e => setMsgText(e.target.value)}
                  placeholder="Type your emergency broadcast message…"
                  rows={3}
                  style={{
                    width: "100%", background: "#0a0a14", border: "1px solid #1a1a22",
                    borderRadius: 8, padding: "8px 12px", color: "#e0e0e0",
                    fontSize: 11, outline: "none", fontFamily: "monospace",
                    resize: "none", lineHeight: 1.4, marginBottom: 8,
                  }}
                />

                {/* AI auto-compose */}
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={async () => {
                      setMsgSending(true);
                      const targetWard = msgTarget === "ALL" ? "all wards" : WARDS.find(w => w.id === msgTarget)?.name;
                      try {
                        const reply = await callClaude([{
                          role: "user",
                          content: `Generate a concise, urgent ${msgType} broadcast message for ${targetWard}. Keep it under 100 words. Be direct and actionable.`
                        }], buildContext() + "\nGenerate ONLY the message text, no explanation or formatting.");
                        setMsgText(reply.replace(/^["']|["']$/g, "").trim());
                      } catch { setMsgText("⚠️ AI unavailable. Please type your message."); }
                      setMsgSending(false);
                    }}
                    style={{
                      flex: 1, background: "#0040ff14", border: "1px solid #0044ff44",
                      borderRadius: 8, padding: "7px", color: "#0088ff",
                      fontSize: 10, cursor: "pointer", fontWeight: 700,
                    }}>🤖 AI Draft{msgSending ? "ing…" : ""}</button>
                  <button
                    onClick={sendMessage}
                    disabled={!msgText.trim() || msgSending}
                    style={{
                      flex: 2, background: msgText.trim() ? `linear-gradient(135deg,${msgTypeColor[msgType]}cc,${msgTypeColor[msgType]})` : "#111",
                      border: "none", borderRadius: 8, padding: "7px",
                      color: msgText.trim() ? "#fff" : "#333",
                      fontSize: 10, cursor: msgText.trim() ? "pointer" : "not-allowed",
                      fontWeight: 800, letterSpacing: 0.5, transition: "all 0.2s",
                    }}>📡 Broadcast {msgType}</button>
                </div>
              </div>

              {/* Message log */}
              <div style={{ flex: 1, overflow: "auto", padding: "10px 14px" }}>
                <div style={{ color: "#2a2a4a", fontSize: 8, letterSpacing: 2, marginBottom: 8 }}>BROADCAST LOG</div>
                {messages.length === 0 && (
                  <div style={{ color: "#1a1a2a", fontSize: 10, textAlign: "center", paddingTop: 20 }}>No messages sent yet</div>
                )}
                {messages.map(m => (
                  <div key={m.id} className="ai-msg-bubble" style={{
                    background: "#0a0a14", border: `1px solid ${msgTypeColor[m.type]}22`,
                    borderLeft: `3px solid ${msgTypeColor[m.type]}`,
                    borderRadius: 8, padding: "8px 12px", marginBottom: 8,
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <span style={{
                          background: `${msgTypeColor[m.type]}18`,
                          color: msgTypeColor[m.type],
                          fontSize: 7, padding: "1px 6px", borderRadius: 3,
                          fontWeight: 800, letterSpacing: 1,
                        }}>{m.type}</span>
                        <span style={{ color: "#444", fontSize: 9 }}>→ {m.target}</span>
                      </div>
                      <span style={{ color: "#1a1a2a", fontSize: 8, fontFamily: "monospace" }}>{m.time}</span>
                    </div>
                    <div style={{ color: "#999", fontSize: 10, lineHeight: 1.4 }}>{m.text}</div>
                    <div style={{ color: "#30d158", fontSize: 8, marginTop: 4 }}>✓ Delivered</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );

}

// ─── Root export — wraps everything in AuthGate ───────────────────────────────
export default function App() {
  return <AuthGate><Dashboard /></AuthGate>;
}

function Dashboard() {
  const [tick,      setTick]      = useState(0);
  const [live,      setLive]      = useState(true);
  const [online,    setOnline]    = useState(null);   // null=checking true/false
  const [probs,     setProbs]     = useState(() => Object.fromEntries(WARDS.map(w => [w.id, w.base])));
  const [sens,      setSens]      = useState(() => Object.fromEntries(WARDS.map(w => [w.id, makeSensor(w, 0)])));
  const [hist,      setHist]      = useState(() => Object.fromEntries(WARDS.map(w => [w.id, [w.base]])));
  const [alerts,    setAlerts]    = useState([]);
  const [stats,     setStats]     = useState({ critical:0, high:0, total_unacknowledged:0 });
  const [sel,       setSel]       = useState("W4");
  const [search,    setSearch]    = useState("");
  const [found,     setFound]     = useState(null);
  const [hovered,   setHovered]   = useState(null);
  const prevP  = useRef({});
  const alertN = useRef(0);

  // ── 1. Health check ───────────────────────────────────────────────────────
  useEffect(() => {
    get("/health")
      .then(() => setOnline(true))
      .catch(() => setOnline(false));
  }, []);

  // ── 2. Pull fresh data from backend ───────────────────────────────────────
  const pullBackend = useCallback(async () => {
    try {
      const [summary, alertStats, activeAlerts] = await Promise.all([
        get("/wards/summary"),
        get("/alerts/stats"),
        get("/alerts/?acknowledged=false&limit=8"),
      ]);
      const newP = {};
      summary.forEach(w => { newP[w.ward_id] = w.latest_probability ?? 0; });
      setProbs(p => ({ ...p, ...newP }));
      setStats(alertStats);
      setAlerts(activeAlerts.map(a => ({
        id:    a.id,
        ward:  a.ward_id,
        p:     a.flood_probability,
        level: a.risk_level || (a.flood_probability >= 0.75 ? "CRITICAL" : "HIGH"),
        time:  new Date(a.created_at).toLocaleTimeString(),
        fromDB: true,
      })));
      const h = await get(`/predict/history/${sel}?limit=30`);
      setHist(prev => ({ ...prev, [sel]: h.map(r => r.flood_probability) }));
      setOnline(true);
    } catch {
      setOnline(false);
    }
  }, [sel]);

  // ── 3. Push simulated sensors TO backend (backend ML predicts) ────────────
  const pushSensors = useCallback(async (t) => {
    const results = await Promise.allSettled(
      WARDS.map(async ward => {
        const s = makeSensor(ward, t);
        try {
          const res = await post("/predict/sensor", {
            ward_id:          ward.id,
            rainfall_mm:      s.rain,
            river_level_m:    s.river,
            soil_saturation:  s.soil,
            drainage_capacity:s.drain,
            urban_cover:      s.urban,
            source:           "simulated",
          });
          return { id: ward.id, s, p: res.flood_probability };
        } catch {
          return { id: ward.id, s, p: localPredict(s) };
        }
      })
    );
    const newP = {}, newS = {};
    results.forEach(r => {
      if (r.status === "fulfilled") {
        const { id, s, p } = r.value;
        newP[id] = p; newS[id] = s;
        const prev = prevP.current[id] || 0;
        if (p >= 0.75 && prev < 0.75) {
          const w = WARDS.find(x => x.id === id);
          setAlerts(a => [{ id:++alertN.current, ward:w.name, p, level:"CRITICAL", time:new Date().toLocaleTimeString() }, ...a].slice(0,8));
        } else if (p >= 0.55 && prev < 0.55) {
          const w = WARDS.find(x => x.id === id);
          setAlerts(a => [{ id:++alertN.current, ward:w.name, p, level:"HIGH", time:new Date().toLocaleTimeString() }, ...a].slice(0,8));
        }
        prevP.current[id] = p;
      }
    });
    setSens(s => ({ ...s, ...newS }));
    setProbs(p => ({ ...p, ...newP }));
    setHist(h => {
      const u = { ...h };
      Object.entries(newP).forEach(([id, p]) => {
        u[id] = [...(h[id] || []).slice(-28), p];
      });
      return u;
    });
  }, []);

  // ── 4. Local-only simulation (no backend) ─────────────────────────────────
  const runLocal = useCallback((t) => {
    const newP = {}, newS = {};
    WARDS.forEach(ward => {
      const s = makeSensor(ward, t);
      const p = localPredict(s);
      newP[ward.id] = p; newS[ward.id] = s;
      const prev = prevP.current[ward.id] || 0;
      if (p >= 0.75 && prev < 0.75)
        setAlerts(a => [{ id:++alertN.current, ward:ward.name, p, level:"CRITICAL", time:new Date().toLocaleTimeString() }, ...a].slice(0,8));
      else if (p >= 0.55 && prev < 0.55)
        setAlerts(a => [{ id:++alertN.current, ward:ward.name, p, level:"HIGH", time:new Date().toLocaleTimeString() }, ...a].slice(0,8));
      prevP.current[ward.id] = p;
    });
    setSens(newS); setProbs(newP);
    setHist(h => {
      const u = { ...h };
      WARDS.forEach(w => { u[w.id] = [...(h[w.id]||[]).slice(-28), newP[w.id]]; });
      return u;
    });
  }, []);

  // ── 5. Main tick ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!live) return;
    const iv = setInterval(() => {
      setTick(t => {
        const nt = t + 1;
        if (online) {
          pushSensors(nt);
          if (nt % 3 === 0) pullBackend();
        } else {
          runLocal(nt);
        }
        return nt;
      });
    }, 3000);
    return () => clearInterval(iv);
  }, [live, online, pushSensors, pullBackend, runLocal]);

  useEffect(() => { if (online) pullBackend(); }, [online, pullBackend]);

  // ── Derived ───────────────────────────────────────────────────────────────
  const sw = WARDS.find(w => w.id === sel);
  const sp = probs[sel] || 0;
  const ss = sens[sel]  || {};
  const sr = risk(sp);
  const critical = Object.values(probs).filter(p => p >= 0.75).length;
  const highCnt  = Object.values(probs).filter(p => p >= 0.55 && p < 0.75).length;

  const doSearch = () => {
    const q = search.toLowerCase().trim();
    if (!q) return;
    const m = WARDS.find(w => w.name.toLowerCase().includes(q) || w.county.toLowerCase().includes(q));
    if (m) { setFound(m.id); setSel(m.id); }
    else window.open(`https://www.google.com/maps/search/${encodeURIComponent(search + ", Kenya")}`, "_blank");
  };

  const openMaps     = w  => window.open(`https://www.google.com/maps/@${w.lat},${w.lng},12z`, "_blank");
  const openFloodMap = w  => window.open(`https://www.google.com/maps/search/${encodeURIComponent(w.name+" Kenya flood zone")}/@${w.lat},${w.lng},11z`, "_blank");

  const ackAlert = async (id, fromDB) => {
    if (fromDB && online) {
      try { await patch(`/alerts/${id}/acknowledge`, { acknowledged_by:"operator" }); } catch {}
    }
    setAlerts(a => a.filter(x => x.id !== id));
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div style={{ fontFamily:"'Syne',sans-serif", background:"#4848ce", color:"#e8e8f0", minHeight:"100vh", overflow:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=JetBrains+Mono:wght@400;700&display=swap');
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.2}}
        @keyframes ring{0%{transform:scale(1);opacity:0.6}100%{transform:scale(2.5);opacity:0}}
        @keyframes slide{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:#1a1a2a}
        input::placeholder{color:#2a2a3a}
        textarea::placeholder{color:#2a2a3a}
      `}</style>

      {/* ── TOP BAR ── */}
      <div style={{ background:"linear-gradient(90deg,#06060f,#0a0a18,#06060f)", borderBottom:"1px solid #12121e", padding:"0 20px", height:52, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:10, background:"linear-gradient(135deg,#0040ff,#00aaff)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, boxShadow:"0 0 20px #0040ff66" }}>🌊</div>
          <div>
            <div style={{ fontWeight:800, fontSize:15, letterSpacing:-0.5, color:"#fff" }}>FloodSense <span style={{color:"#0088ff"}}>AI</span></div>
            <div style={{ fontSize:8, color:"#2a2a3a", letterSpacing:2 }}>KENYA EARLY WARNING SYSTEM</div>
          </div>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:5, background:online?"#30d15812":"#ff2d5512", border:`1px solid ${online?"#30d15844":"#ff2d5544"}`, borderRadius:6, padding:"3px 10px" }}>
            <div style={{ width:5, height:5, borderRadius:"50%", background:online===null?"#555":online?"#30d158":"#ff2d55", animation:online?"pulse 2s infinite":"none" }}/>
            <span style={{ fontSize:9, color:online===null?"#555":online?"#30d158":"#ff2d55", fontWeight:800, letterSpacing:1 }}>
              {online===null ? "CONNECTING…" : online ? "BACKEND LIVE" : "OFFLINE · LOCAL ML"}
            </span>
          </div>
          {critical > 0 && <div style={{ background:"#ff2d5514", border:"1px solid #ff2d5566", borderRadius:6, padding:"3px 10px", fontSize:10, color:"#ff2d55", fontWeight:800, animation:"pulse 1s infinite" }}>🚨 {critical} CRITICAL</div>}
          {highCnt  > 0 && <div style={{ background:"#ff950014", border:"1px solid #ff950066", borderRadius:6, padding:"3px 10px", fontSize:10, color:"#ff9500", fontWeight:700 }}>⚠ {highCnt} HIGH</div>}
          <div onClick={() => setLive(l => !l)} style={{ display:"flex", alignItems:"center", gap:6, background:live?"#30d15814":"#33333322", border:`1px solid ${live?"#30d15866":"#333"}`, borderRadius:6, padding:"4px 10px", cursor:"pointer" }}>
            <div style={{ width:6, height:6, borderRadius:"50%", background:live?"#30d158":"#444", animation:live?"pulse 1.5s infinite":"none" }}/>
            <span style={{ fontSize:9, color:live?"#30d158":"#555", fontWeight:800, letterSpacing:1 }}>{live?"LIVE":"PAUSED"}</span>
          </div>
          <div style={{ fontSize:9, color:"#1a1a2a", fontFamily:"monospace" }}>T+{tick}</div>
        </div>
      </div>

      {/* Offline banner */}
      {online === false && (
        <div style={{ background:"#120a06", borderBottom:"1px solid #ff2d5520", padding:"5px 20px", fontSize:10, color:"#ff8866", display:"flex", alignItems:"center", gap:8 }}>
          ⚡ Backend offline — running local ML. Start it:
          <code style={{ background:"#0a0808", padding:"1px 8px", borderRadius:4, color:"#ff9500", marginLeft:4 }}>
            uvicorn app.main:app --reload
          </code>
          — dashboard auto-reconnects when it starts.
        </div>
      )}

      {/* ── 3-PANEL LAYOUT ── */}
      <div style={{ display:"grid", gridTemplateColumns:"200px 1fr 265px", height:`calc(100vh - ${online===false?76:52}px)`, overflow:"hidden" }}>

        {/* LEFT — Ward list */}
        <div style={{ borderRight:"1px solid #0f0f1a", overflow:"auto", padding:"10px 0" }}>
          <div style={{ padding:"6px 12px 8px", fontSize:8, color:"#1a1a2a", letterSpacing:2 }}>MONITORED ZONES</div>
          {WARDS.map(ward => {
            const p  = probs[ward.id] || 0;
            const r  = risk(p);
            const on = sel === ward.id;
            return (
              <div key={ward.id} onClick={() => setSel(ward.id)} style={{ padding:"10px 12px", cursor:"pointer", borderLeft:`3px solid ${on?r.color:"transparent"}`, background:on?`${r.color}08`:"transparent", transition:"all 0.15s" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ color:on?"#fff":"#555", fontWeight:700, fontSize:11 }}>{ward.name}</div>
                  <div style={{ color:r.color, fontSize:12, fontFamily:"monospace", fontWeight:700 }}>{Math.round(p*100)}%</div>
                </div>
                <div style={{ color:"#2a2a3a", fontSize:9, marginTop:2 }}>{ward.county}</div>
                <svg width="100%" height={18} style={{ marginTop:4 }}>
                  {(() => {
                    const data = hist[ward.id] || [];
                    if (data.length < 2) return null;
                    const mn=Math.min(...data), mx=Math.max(...data), rng=mx-mn||0.01, W=164;
                    const pts = data.map((v,i) => `${(i/(data.length-1))*W},${18-((v-mn)/rng)*16}`).join(" ");
                    return <polyline points={pts} fill="none" stroke={r.color} strokeWidth="1.2" strokeLinejoin="round" opacity="0.8"/>;
                  })()}
                </svg>
                <div style={{ display:"flex", justifyContent:"flex-end", marginTop:2 }}>
                  <span style={{ background:r.bg, color:r.color, fontSize:7, padding:"1px 5px", borderRadius:3, letterSpacing:1, fontWeight:700 }}>{r.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* CENTER — Map */}
        <div style={{ overflow:"auto", padding:16, display:"flex", flexDirection:"column", gap:14 }}>

          {/* Search */}
          <div style={{ display:"flex", gap:8 }}>
            <input value={search} onChange={e => { setSearch(e.target.value); setFound(null); }}
              onKeyDown={e => e.key === "Enter" && doSearch()}
              placeholder="🔍  Search ward, county or any Kenya location…"
              style={{ flex:1, background:"#0a0a14", border:"1px solid #1a1a22", borderRadius:8, padding:"9px 14px", color:"#e0e0e0", fontSize:11, outline:"none", fontFamily:"monospace" }}
            />
            <button onClick={doSearch} style={{ background:"linear-gradient(135deg,#0044cc,#0088ff)", border:"none", borderRadius:8, padding:"9px 18px", color:"#fff", fontSize:11, fontWeight:800, cursor:"pointer" }}>Search →</button>
            {found && <button onClick={() => { setFound(null); setSearch(""); }} style={{ background:"#1a1a22", border:"1px solid #2a2a3a", borderRadius:8, padding:"9px 12px", color:"#666", fontSize:11, cursor:"pointer" }}>✕</button>}
          </div>

          {/* Search result banner */}
          {found && (() => {
            const fw = WARDS.find(w => w.id === found);
            const fp = probs[found] || 0;
            const fr = risk(fp);
            return (
              <div style={{ background:fr.bg, border:`1px solid ${fr.color}44`, borderRadius:10, padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", animation:"slide 0.3s ease" }}>
                <div>
                  <span style={{ color:fr.color, fontWeight:800, fontSize:13 }}>📍 {fw.name}, {fw.county} County</span>
                  <span style={{ color:"#555", fontSize:10, marginLeft:10 }}>Flood Risk: <span style={{ color:fr.color, fontWeight:700 }}>{Math.round(fp*100)}% · {fr.label}</span></span>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <button onClick={() => openMaps(fw)}     style={{ background:"#0055ff22", border:"1px solid #0055ff44", borderRadius:6, padding:"5px 12px", color:"#0088ff", fontSize:10, cursor:"pointer", fontWeight:700 }}>Open Google Maps ↗</button>
                  <button onClick={() => openFloodMap(fw)} style={{ background:`${fr.color}18`, border:`1px solid ${fr.color}44`, borderRadius:6, padding:"5px 12px", color:fr.color,    fontSize:10, cursor:"pointer", fontWeight:700 }}>Flood Zone ↗</button>
                </div>
              </div>
            );
          })()}

          {/* Kenya SVG Map */}
          <div style={{ background:"#3f4fc7", border:"1px solid #0f0f1a", borderRadius:12, overflow:"hidden", position:"relative" }}>
            <div style={{ position:"absolute", top:10, left:12, zIndex:10, display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ color:"#8ed30e", fontSize:8, letterSpacing:2 }}>FLOOD RISK MAP · KENYA</span>
              <span style={{ background:online?"#30d15814":"#1a1a2a14", border:`1px solid ${online?"#30d15840":"#1a1a2a"}`, borderRadius:4, padding:"1px 6px", fontSize:7, color:online?"#30d158":"#333", letterSpacing:1 }}>
                {online ? "BACKEND DATA" : "LOCAL SIM"}
              </span>
            </div>

            <svg width="100%" viewBox={`0 0 ${MW} ${MH}`} style={{ display:"block" }}>
              <rect width={MW} height={MH} fill="#07080f"/>
              {[...Array(10)].map((_,i) => <line key={`v${i}`} x1={(i+1)*MW/11} y1={0} x2={(i+1)*MW/11} y2={MH} stroke="#0c0d14" strokeWidth="1"/>)}
              {[...Array(7)].map((_,i)  => <line key={`h${i}`} x1={0} y1={(i+1)*MH/8} x2={MW} y2={(i+1)*MH/8} stroke="#0c0d14" strokeWidth="1"/>)}

              <ellipse cx={proj(-0.5,34.0).x} cy={proj(-0.5,34.0).y} rx={44} ry={52} fill="#080f18" stroke="#0a2a44" strokeWidth="1.5"/>
              <text x={proj(-0.5,34.0).x} y={proj(-0.5,34.0).y+4} textAnchor="middle" fill="#0a2a44" fontSize="8" fontFamily="monospace">Lake Victoria</text>

              <rect x={proj(0,40.4).x} y={0} width={MW} height={MH} fill="#060b10" opacity="0.7"/>
              <text x={proj(-2.5,40.8).x} y={proj(-2.5,40.8).y} fill="#0a1a28" fontSize="8" fontFamily="monospace">Indian Ocean</text>

              {[{n:"Nairobi",lat:-1.28,lng:36.82},{n:"Mombasa",lat:-4.05,lng:39.67},{n:"Kisumu",lat:-0.09,lng:34.76},{n:"Nakuru",lat:-0.28,lng:36.07}].map(c => {
                const {x,y} = proj(c.lat,c.lng);
                return <g key={c.n}><circle cx={x} cy={y} r={2} fill="#1a1a2a"/><text x={x+4} y={y+3} fill="#1a1a2a" fontSize="7" fontFamily="monospace">{c.n}</text></g>;
              })}

              {WARDS.map(ward => {
                const p = probs[ward.id]||0, r = risk(p), {x,y} = proj(ward.lat,ward.lng);
                return <circle key={`hl${ward.id}`} cx={x} cy={y} r={18+p*55} fill={r.color} fillOpacity={0.07} stroke={r.color} strokeOpacity={0.15} strokeWidth="1"/>;
              })}

              {WARDS.map(ward => {
                const p = probs[ward.id]||0, r = risk(p), {x,y} = proj(ward.lat,ward.lng);
                const isSel = sel===ward.id, isHov = hovered===ward.id, isFnd = found===ward.id;
                const sz = isSel||isFnd ? 13 : isHov ? 11 : 8;
                return (
                  <g key={ward.id} style={{ cursor:"pointer" }} onClick={() => { setSel(ward.id); openMaps(ward); }} onMouseEnter={() => setHovered(ward.id)} onMouseLeave={() => setHovered(null)}>
                    {p >= 0.75 && <circle cx={x} cy={y} r={sz+10} fill="none" stroke={r.color} strokeWidth="1" strokeOpacity="0.3" style={{ animation:"ring 2s infinite" }}/>}
                    {(isSel||isFnd) && <circle cx={x} cy={y} r={sz+5} fill="none" stroke={r.color} strokeWidth="1.5" strokeOpacity="0.5"/>}
                    <circle cx={x} cy={y} r={sz} fill={r.color} style={{ filter:`drop-shadow(0 0 ${sz*1.2}px ${r.color})` }}/>
                    <circle cx={x} cy={y} r={sz*0.4} fill="rgba(255,255,255,0.5)"/>
                    {(isHov||isSel||isFnd) && (
                      <g>
                        <rect x={x+sz+4} y={y-22} width={112} height={44} fill="#09090f" stroke={r.color} strokeWidth="1" rx="5" fillOpacity="0.97"/>
                        <text x={x+sz+10} y={y-7}  fill="#fff"   fontSize="9" fontFamily="'Syne',sans-serif"  fontWeight="700">{ward.name}</text>
                        <text x={x+sz+10} y={y+6}  fill={r.color} fontSize="9" fontFamily="monospace" fontWeight="700">{Math.round(p*100)}% · {r.label}</text>
                        <text x={x+sz+10} y={y+18} fill="#2a2a3a" fontSize="7" fontFamily="monospace">{online?"API ✓":"Local"} · Click→Maps</text>
                      </g>
                    )}
                    {!isHov&&!isSel&&!isFnd && <text x={x+sz+4} y={y+4} fill={r.color} fontSize="7" fontFamily="monospace" opacity="0.8">{Math.round(p*100)}%</text>}
                  </g>
                );
              })}

              <g transform={`translate(8,${MH-76})`}>
                <rect width={124} height={70} fill="#08125e" fillOpacity="0.95" stroke="#111" strokeWidth="1" rx="5"/>
                {[["CRITICAL ≥75%","#ff2d55"],["HIGH 55–74%","#ff9500"],["MODERATE 35–54%","#ffd60a"],["LOW < 35%","#30d158"]].map(([l,c],i) => (
                  <g key={l} transform={`translate(8,${13+i*14})`}>
                    <circle cx={4} cy={0} r={4} fill={c}/>
                    <text x={12} y={4} fill={c} fontSize="7.5" fontFamily="monospace">{l}</text>
                  </g>
                ))}
              </g>
            </svg>
            <div style={{ position:"absolute", bottom:8, right:10, fontSize:8, color:"#dfdff8", fontFamily:"monospace" }}>Click any marker → Google Maps</div>
          </div>

          {/* Ward quick-access pills */}
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {WARDS.map(ward => {
              const p = probs[ward.id]||0, r = risk(p);
              return (
                <div key={ward.id} onClick={() => { setSel(ward.id); openMaps(ward); }}
                  style={{ background:r.bg, border:`1px solid ${r.color}44`, borderRadius:8, padding:"5px 12px", cursor:"pointer", display:"flex", alignItems:"center", gap:7, transition:"all 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = r.color}
                  onMouseLeave={e => e.currentTarget.style.borderColor = `${r.color}44`}
                >
                  <div style={{ width:7, height:7, borderRadius:"50%", background:r.color, boxShadow:`0 0 6px ${r.color}`, animation:p>=0.75?"pulse 1s infinite":"none" }}/>
                  <span style={{ color:"#ccc", fontSize:10, fontWeight:700 }}>{ward.name}</span>
                  <span style={{ color:r.color, fontSize:11, fontFamily:"monospace", fontWeight:700 }}>{Math.round(p*100)}%</span>
                  <span style={{ color:"#f0e114", fontSize:9 }}>↗</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT — Detail panel */}
        <div style={{ borderLeft:"1px solid #0f0f1a", overflow:"auto", padding:14, display:"flex", flexDirection:"column", gap:12 }}>

          {/* Big risk number */}
          <div style={{ background:sr.bg, border:`1px solid ${sr.color}44`, borderRadius:12, padding:14, boxShadow:`0 0 30px ${sr.color}18` }}>
            <div style={{ color:"#cf3232", fontSize:8, letterSpacing:2, marginBottom:4 }}>SELECTED ZONE</div>
            <div style={{ color:"#fff", fontWeight:800, fontSize:16, fontFamily:"'Syne',sans-serif" }}>{sw?.name}</div>
            <div style={{ color:"#1212e4", fontSize:9, marginBottom:10 }}>{sw?.county} County · {((sw?.pop||0)/1000).toFixed(0)}K residents</div>
            <div style={{ color:sr.color, fontSize:52, fontWeight:800, fontFamily:"monospace", lineHeight:1, textShadow:`0 0 30px ${sr.color}88` }}>
              {Math.round(sp*100)}%
            </div>
            <div style={{ color:sr.color, fontSize:10, letterSpacing:3, fontWeight:800, marginTop:2, animation:sp>=0.75?"pulse 1s infinite":"none" }}>{sr.label}</div>
            <div style={{ height:5, background:"#7ec2e9", borderRadius:3, overflow:"hidden", marginTop:10 }}>
              <div style={{ width:`${sp*100}%`, height:"100%", background:`linear-gradient(90deg,#0044cc,${sr.color})`, borderRadius:3, transition:"width 0.6s", boxShadow:`0 0 10px ${sr.color}` }}/>
            </div>
            <div style={{ color:"#b6b6da", fontSize:8, marginTop:5, display:"flex", justifyContent:"space-between" }}>
              <span>Source: {online ? "FastAPI + ML" : "Local ML"}</span>
              <span>T+{tick}</span>
            </div>
          </div>

          {/* Live sensor bars */}
          <div style={{ background:"#ee5914", border:"1px solid #0f0f1a", borderRadius:10, padding:12 }}>
            <div style={{ color:"#9898c5", fontSize:8, letterSpacing:2, marginBottom:10 }}>LIVE SENSOR READINGS</div>
            {[
              ["Rain",     `${ss.rain?.toFixed(1)||0} mm/h`,    ss.rain||0,  100, "#0088ff"],
              ["River",    `${ss.river?.toFixed(2)||0} m`,      ss.river||0, 7,   "#00ccff"],
              ["Soil",     `${((ss.soil||0)*100).toFixed(0)}%`, ss.soil||0,  1,   "#ff9500"],
              ["Drainage", `${((ss.drain||0)*100).toFixed(0)}%`,ss.drain||0, 1,   "#30d158"],
              ["Urban",    `${((ss.urban||0)*100).toFixed(0)}%`,ss.urban||0, 1,   "#bf5af2"],
            ].map(([label,val,raw,max,color]) => (
              <div key={label} style={{ marginBottom:8 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ color:"#7c0c4a", fontSize:9 }}>{label}</span>
                  <span style={{ color, fontSize:10, fontFamily:"monospace", fontWeight:700 }}>{val}</span>
                </div>
                <div style={{ height:3, background:"#111", borderRadius:2, overflow:"hidden" }}>
                  <div style={{ width:`${Math.min(raw/max,1)*100}%`, height:"100%", background:color, borderRadius:2, transition:"width 0.6s", boxShadow:`0 0 5px ${color}88` }}/>
                </div>
              </div>
            ))}
          </div>

          {/* Trend chart */}
          <div style={{ background:"rgb(209, 89, 19)", border:"1px solid #9999eb", borderRadius:10, padding:12 }}>
            <div style={{ color:"rgb(27, 24, 241)", fontSize:8, letterSpacing:2, marginBottom:8 }}>RISK TREND {online?"(DB)":"(LOCAL)"}</div>
            <svg width="100%" height={52}>
              {(() => {
                const data = hist[sel] || [];
                if (data.length < 2) return null;
                const mn=Math.min(...data), mx=Math.max(...data), rng=mx-mn||0.01, W=232;
                const pts = data.map((v,i) => `${(i/(data.length-1))*W},${52-((v-mn)/rng)*46-3}`).join(" ");
                const last = data[data.length-1], lx=W, ly=52-((last-mn)/rng)*46-3;
                return (<>
                  <defs>
                    <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={sr.color} stopOpacity="0.25"/>
                      <stop offset="100%" stopColor={sr.color} stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  <polygon points={`0,52 ${pts} ${W},52`} fill="url(#tg)"/>
                  <polyline points={pts} fill="none" stroke={sr.color} strokeWidth="1.5" strokeLinejoin="round"/>
                  <circle cx={lx} cy={ly} r="3" fill={sr.color} style={{ filter:`drop-shadow(0 0 4px ${sr.color})` }}/>
                </>);
              })()}
            </svg>
          </div>

          {/* Actions */}
          <div style={{ background:"#60e016", border:`1px solid ${sr.color}22`, borderRadius:10, padding:12 }}>
            <div style={{ color:"#27d4d4", fontSize:8, letterSpacing:2, marginBottom:10 }}>RECOMMENDED ACTIONS</div>
            {(sp >= 0.75
              ? ["🚨 Evacuate immediately","📞 Alert responders","🚌 Deploy buses","🏥 Notify hospitals","📻 Radio broadcast"]
              : sp >= 0.55
              ? ["⚠ Activate protocol","📋 Prep evacuation","🔊 Public warning","🛑 Close flood roads"]
              : ["✅ Standard monitoring","📊 Log sensor data","🔍 Check drainage"]
            ).map((a,i) => (
              <div key={i} style={{ fontSize:10, color:sr.color, padding:"5px 0", borderBottom:"1px solid #0f0f1a", opacity:0.85 }}>{a}</div>
            ))}
          </div>

          {/* Alerts */}
          {alerts.length > 0 && (
            <div style={{ background:"#1d72e2", border:"1px solid #0f0f1a", borderRadius:10, padding:12 }}>
              <div style={{ color:"#1c1cb9", fontSize:8, letterSpacing:2, marginBottom:8 }}>LIVE ALERTS {online?"· DB":"· LOCAL"}</div>
              {alerts.slice(0,5).map(a => {
                const r = risk(a.p);
                return (
                  <div key={a.id} style={{ display:"flex", gap:8, padding:"6px 0", borderBottom:"1px solid #0a0a12", animation:"slide 0.3s ease", alignItems:"flex-start" }}>
                    <div style={{ width:6, height:6, borderRadius:"50%", background:r.color, marginTop:3, flexShrink:0, boxShadow:`0 0 5px ${r.color}`, animation:a.level==="CRITICAL"?"pulse 1s infinite":"none" }}/>
                    <div style={{ flex:1 }}>
                      <div style={{ color:r.color, fontSize:9, fontWeight:800 }}>{a.level} · {a.ward}</div>
                      <div style={{ color:"#1111e7", fontSize:8 }}>{a.time} · {Math.round(a.p*100)}%</div>
                    </div>
                    <button onClick={() => ackAlert(a.id, a.fromDB)} style={{ background:"none", border:"none", color:"#2a2a3a", cursor:"pointer", fontSize:13, lineHeight:1 }}>✕</button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Open Maps button */}
          <button onClick={() => sw && openMaps(sw)} style={{ background:`linear-gradient(135deg,${sr.color}22,${sr.color}11)`, border:`1px solid ${sr.color}55`, borderRadius:10, padding:"10px", color:sr.color, fontSize:11, fontWeight:800, cursor:"pointer", fontFamily:"'Syne',sans-serif", letterSpacing:0.5 }}>
            🗺 View {sw?.name} on Google Maps ↗
          </button>
        </div>
      </div>

      {/* ── FLOATING AI PANEL ── */}
      <AIPanel probs={probs} sens={sens} sel={sel} online={online} tick={tick} />
    </div>
  );
}