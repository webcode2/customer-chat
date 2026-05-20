import { jsxs as a, jsx as e, Fragment as N } from "react/jsx-runtime";
import { useState as c, useRef as H, useEffect as z, useCallback as P } from "react";
const R = "__cc_sdk_session__", V = {
  accent: "#10b981",
  // Launcher button + user bubbles
  accentText: "#ffffff",
  bg: "#0f172a",
  // Widget background
  surface: "#1e293b",
  // Header + input background
  text: "#f1f5f9",
  // Primary text
  subtext: "#94a3b8",
  // Secondary text
  border: "rgba(255,255,255,0.08)",
  botBubble: "#1e293b",
  userBubble: "#10b981",
  radius: "16px",
  fontFamily: "Inter, system-ui, -apple-system, sans-serif"
}, G = (r) => {
  try {
    return JSON.parse(atob(r.split(".")[1]));
  } catch {
    return {};
  }
}, L = "@keyframes cc-spin{to{transform:rotate(360deg)}}";
let M = !1;
const Y = () => {
  if (M || typeof document > "u") return;
  const r = document.createElement("style");
  r.textContent = L, document.head.appendChild(r), M = !0;
}, q = ({ color: r }) => /* @__PURE__ */ e("div", { style: { display: "flex", gap: "4px", alignItems: "center", padding: "4px 0" }, children: [0, 1, 2].map((o) => /* @__PURE__ */ e("span", { style: {
  width: 7,
  height: 7,
  borderRadius: "50%",
  background: r,
  animation: `cc-spin 1s ${o * 0.2}s infinite`,
  opacity: 0.6
} }, o)) }), K = ({ msg: r, theme: o }) => {
  const u = r.role === "user", f = r.role === "human_agent";
  return /* @__PURE__ */ e("div", { style: { display: "flex", justifyContent: u ? "flex-end" : "flex-start", marginBottom: 10 }, children: /* @__PURE__ */ a("div", { style: {
    maxWidth: "80%",
    background: u ? o.userBubble : o.botBubble,
    color: o.text,
    padding: "10px 14px",
    borderRadius: u ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
    fontSize: 14,
    lineHeight: 1.5,
    position: "relative"
  }, children: [
    f && /* @__PURE__ */ e("div", { style: { fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#34d399", marginBottom: 4 }, children: "Support Agent" }),
    /* @__PURE__ */ e("span", { style: { whiteSpace: "pre-wrap" }, children: r.content })
  ] }) });
}, Q = ({ onSubmit: r, theme: o, agentName: u }) => {
  const [f, m] = c(""), [t, g] = c(!1), [y, l] = c(""), S = async (d) => {
    if (d.preventDefault(), !f.trim() || !f.includes("@")) {
      l("Please enter a valid email.");
      return;
    }
    g(!0), l("");
    try {
      await r(f.trim());
    } catch (w) {
      l(w.message || "Failed to start session.");
    } finally {
      g(!1);
    }
  };
  return /* @__PURE__ */ a("div", { style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 20px", gap: 16 }, children: [
    /* @__PURE__ */ e("div", { style: { width: 56, height: 56, borderRadius: "50%", background: o.accent, display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ e("svg", { width: "24", height: "24", fill: "none", stroke: o.accentText, strokeWidth: "2", viewBox: "0 0 24 24", children: /* @__PURE__ */ e("path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }) }) }),
    /* @__PURE__ */ a("div", { style: { textAlign: "center" }, children: [
      /* @__PURE__ */ e("p", { style: { margin: 0, fontWeight: 700, fontSize: 16, color: o.text }, children: u }),
      /* @__PURE__ */ e("p", { style: { margin: "6px 0 0", fontSize: 13, color: o.subtext }, children: "Enter your email to start chatting" })
    ] }),
    /* @__PURE__ */ a("form", { onSubmit: S, style: { width: "100%", display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e(
        "input",
        {
          type: "email",
          value: f,
          onChange: (d) => m(d.target.value),
          placeholder: "you@example.com",
          required: !0,
          style: {
            width: "100%",
            boxSizing: "border-box",
            padding: "12px 14px",
            borderRadius: 10,
            background: o.surface,
            border: `1px solid ${o.border}`,
            color: o.text,
            fontSize: 14,
            outline: "none"
          }
        }
      ),
      y && /* @__PURE__ */ e("p", { style: { margin: 0, fontSize: 12, color: "#f87171" }, children: y }),
      /* @__PURE__ */ e("button", { type: "submit", disabled: t, style: {
        padding: "12px",
        borderRadius: 10,
        border: "none",
        cursor: "pointer",
        background: o.accent,
        color: o.accentText,
        fontWeight: 700,
        fontSize: 14,
        opacity: t ? 0.6 : 1
      }, children: t ? "Starting…" : "Start Chat" })
    ] })
  ] });
}, Z = ({
  publicToken: r,
  agentUrl: o = "http://localhost:8000",
  agentName: u = "Support",
  theme: f = {},
  position: m = "right"
}) => {
  const t = { ...V, ...f };
  Y();
  const [g, y] = c(!1), [l, S] = c(null), [d, w] = c(null), [v, k] = c([{ role: "agent", content: `Hi! I'm ${u}. How can I help you today?` }]), [I, j] = c(""), [E, _] = c(!1), [h, C] = c("idle"), [B, D] = c(!1), b = H(null), O = H(null);
  z(() => {
    const n = sessionStorage.getItem(R);
    if (n)
      try {
        const { sessionId: s, guestToken: p, msgs: i } = JSON.parse(n), { exp: T } = G(p);
        T && T * 1e3 > Date.now() ? (S(s), w(p), i != null && i.length && k(i)) : sessionStorage.removeItem(R);
      } catch {
        sessionStorage.removeItem(R);
      }
  }, []), z(() => {
    l && d && sessionStorage.setItem(R, JSON.stringify({ sessionId: l, guestToken: d, msgs: v }));
  }, [v, l, d]), z(() => {
    var n;
    (n = O.current) == null || n.scrollIntoView({ behavior: "smooth" });
  }, [v, E]);
  const $ = P((n, s) => {
    b.current && b.current.close();
    const p = o.replace(/^http/, "ws"), i = new WebSocket(`${p}/ws/customer/${n}?token=${s}`);
    b.current = i, C("connecting"), i.onopen = () => C("open"), i.onclose = () => C("closed"), i.onerror = () => C("closed"), i.onmessage = (T) => {
      const x = JSON.parse(T.data);
      if (x.type === "typing") {
        _(!0);
        return;
      }
      _(!1), x.type === "agent_message" && (k((W) => [...W, { role: x.role, content: x.content }]), x.role === "human_agent" && D(!0)), x.type === "info" && k((W) => [...W, { role: "agent", content: x.content }]);
    };
  }, [o]);
  z(() => (l && d && g && $(l, d), () => {
    var n;
    (n = b.current) == null || n.close();
  }), [l, d, g, $]);
  const J = async (n) => {
    const s = await fetch(`${o}/api/v1/chat/session/init`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        public_token: r,
        email: n,
        origin: typeof window < "u" ? window.location.origin : ""
      })
    });
    if (!s.ok) {
      const i = await s.json().catch(() => ({}));
      throw new Error(i.detail || "Failed to authenticate. Check your public token and allowed domains.");
    }
    const p = await s.json();
    S(p.session_id), w(p.guest_token);
  }, A = (n) => {
    var p;
    n.preventDefault();
    const s = I.trim();
    !s || ((p = b.current) == null ? void 0 : p.readyState) !== WebSocket.OPEN || (k((i) => [...i, { role: "user", content: s }]), b.current.send(JSON.stringify({ type: "message", content: s })), j(""));
  }, F = m === "left" ? { left: "1.5rem", right: "auto" } : { right: "1.5rem", left: "auto" };
  return /* @__PURE__ */ a("div", { style: { position: "fixed", bottom: "1.5rem", zIndex: 9999, fontFamily: t.fontFamily, ...F }, children: [
    g && /* @__PURE__ */ a("div", { style: {
      width: 360,
      height: 540,
      background: t.bg,
      border: `1px solid ${t.border}`,
      borderRadius: t.radius,
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
      marginBottom: 12
    }, children: [
      /* @__PURE__ */ a("div", { style: {
        padding: "14px 16px",
        background: t.surface,
        borderBottom: `1px solid ${t.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }, children: [
        /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
          /* @__PURE__ */ e("div", { style: { width: 32, height: 32, borderRadius: "50%", background: t.accent, display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ e("svg", { width: "14", height: "14", fill: "none", stroke: t.accentText, strokeWidth: "2.5", viewBox: "0 0 24 24", children: /* @__PURE__ */ e("path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }) }) }),
          /* @__PURE__ */ a("div", { children: [
            /* @__PURE__ */ e("p", { style: { margin: 0, fontWeight: 700, fontSize: 14, color: t.text }, children: u }),
            /* @__PURE__ */ a("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
              /* @__PURE__ */ e("span", { style: { width: 7, height: 7, borderRadius: "50%", background: B ? "#34d399" : h === "open" ? t.accent : "#6b7280", display: "inline-block" } }),
              /* @__PURE__ */ e("span", { style: { fontSize: 11, color: t.subtext }, children: B ? "Human agent" : h === "open" ? "AI online" : "Connecting…" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e("button", { onClick: () => y(!1), style: { background: "none", border: "none", color: t.subtext, cursor: "pointer", fontSize: 20, lineHeight: 1, padding: 4 }, children: "×" })
      ] }),
      l ? /* @__PURE__ */ a(N, { children: [
        /* @__PURE__ */ a("div", { style: { flex: 1, padding: "16px", overflowY: "auto", display: "flex", flexDirection: "column" }, children: [
          v.map((n, s) => /* @__PURE__ */ e(K, { msg: n, theme: t }, s)),
          E && /* @__PURE__ */ e("div", { style: { display: "flex", justifyContent: "flex-start" }, children: /* @__PURE__ */ e("div", { style: { background: t.botBubble, padding: "10px 14px", borderRadius: "16px 16px 16px 4px" }, children: /* @__PURE__ */ e(q, { color: t.subtext }) }) }),
          /* @__PURE__ */ e("div", { ref: O })
        ] }),
        /* @__PURE__ */ a("form", { onSubmit: A, style: { padding: "12px 14px", borderTop: `1px solid ${t.border}`, display: "flex", gap: 8 }, children: [
          /* @__PURE__ */ e(
            "input",
            {
              value: I,
              onChange: (n) => j(n.target.value),
              placeholder: h === "open" ? "Type a message…" : "Connecting…",
              disabled: h !== "open",
              style: {
                flex: 1,
                background: t.surface,
                border: `1px solid ${t.border}`,
                borderRadius: 10,
                padding: "10px 12px",
                color: t.text,
                fontSize: 13,
                outline: "none",
                opacity: h !== "open" ? 0.5 : 1
              }
            }
          ),
          /* @__PURE__ */ e("button", { type: "submit", disabled: !I.trim() || h !== "open", style: {
            padding: "10px 14px",
            borderRadius: 10,
            border: "none",
            background: t.accent,
            color: t.accentText,
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 13,
            opacity: !I.trim() || h !== "open" ? 0.4 : 1
          }, children: "↑" })
        ] }),
        /* @__PURE__ */ e("div", { style: { padding: "6px 14px 10px", textAlign: "center" }, children: /* @__PURE__ */ e("span", { style: { fontSize: 10, color: t.subtext, opacity: 0.5 }, children: "Powered by Company Assist" }) })
      ] }) : /* @__PURE__ */ e(Q, { onSubmit: J, theme: t, agentName: u })
    ] }),
    /* @__PURE__ */ e(
      "button",
      {
        onClick: () => y((n) => !n),
        "aria-label": g ? "Close chat" : "Open chat",
        style: {
          width: 60,
          height: 60,
          borderRadius: "50%",
          background: t.accent,
          border: "none",
          cursor: "pointer",
          boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: t.accentText,
          transition: "transform 0.2s, box-shadow 0.2s",
          float: m === "left" ? "left" : "right"
        },
        onMouseEnter: (n) => {
          n.currentTarget.style.transform = "scale(1.08)", n.currentTarget.style.boxShadow = "0 8px 28px rgba(0,0,0,0.4)";
        },
        onMouseLeave: (n) => {
          n.currentTarget.style.transform = "scale(1)", n.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.3)";
        },
        children: g ? /* @__PURE__ */ e("svg", { width: "22", height: "22", fill: "none", stroke: "currentColor", strokeWidth: "2.5", viewBox: "0 0 24 24", children: /* @__PURE__ */ e("path", { d: "M18 6 6 18M6 6l12 12" }) }) : /* @__PURE__ */ e("svg", { width: "22", height: "22", fill: "none", stroke: "currentColor", strokeWidth: "2", viewBox: "0 0 24 24", children: /* @__PURE__ */ e("path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }) })
      }
    )
  ] });
};
export {
  Z as ChatWidget,
  Z as default
};
