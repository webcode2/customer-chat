import React, { useState, useEffect, useRef, useCallback } from 'react';

// ─── Inline Styles ────────────────────────────────────────────────────────────
// Rationale: We use inline styles throughout to make the widget truly zero-config.
// No CSS class names, no Tailwind, no stylesheet import needed from the host site.
// Host sites can still override via the `theme` prop.

const STORAGE_KEY = '__cc_sdk_session__';

const defaultTheme = {
  accent: '#10b981',          // Launcher button + user bubbles
  accentText: '#ffffff',
  bg: '#0f172a',              // Widget background
  surface: '#1e293b',         // Header + input background
  text: '#f1f5f9',            // Primary text
  subtext: '#94a3b8',         // Secondary text
  border: 'rgba(255,255,255,0.08)',
  botBubble: '#1e293b',
  userBubble: '#10b981',
  radius: '16px',
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
};

// ─── Helper: decode JWT without a library ─────────────────────────────────────
const decodeJwt = (token) => {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return {}; }
};

// ─── Tiny spin animation injected once ────────────────────────────────────────
const SPIN_CSS = `@keyframes cc-spin{to{transform:rotate(360deg)}}`;
let spinInjected = false;
const injectSpin = () => {
  if (spinInjected || typeof document === 'undefined') return;
  const s = document.createElement('style');
  s.textContent = SPIN_CSS;
  document.head.appendChild(s);
  spinInjected = true;
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const TypingIndicator = ({ color }) => (
  <div style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '4px 0' }}>
    {[0, 1, 2].map(i => (
      <span key={i} style={{
        width: 7, height: 7, borderRadius: '50%', background: color,
        animation: `cc-spin 1s ${i * 0.2}s infinite`,
        opacity: 0.6,
      }} />
    ))}
  </div>
);

const Message = ({ msg, theme }) => {
  const isUser = msg.role === 'user';
  const isHuman = msg.role === 'human_agent';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
      <div style={{
        maxWidth: '80%',
        background: isUser ? theme.userBubble : theme.botBubble,
        color: theme.text,
        padding: '10px 14px',
        borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
        fontSize: 14,
        lineHeight: 1.5,
        position: 'relative',
      }}>
        {isHuman && (
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#34d399', marginBottom: 4 }}>
            Support Agent
          </div>
        )}
        <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
      </div>
    </div>
  );
};

// ─── Email Gate ───────────────────────────────────────────────────────────────

const EmailGate = ({ onSubmit, theme, agentName }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) { setError('Please enter a valid email.'); return; }
    setLoading(true);
    setError('');
    try { await onSubmit(email.trim()); }
    catch (err) { setError(err.message || 'Failed to start session.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 20px', gap: 16 }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: theme.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="24" height="24" fill="none" stroke={theme.accentText} strokeWidth="2" viewBox="0 0 24 24">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: theme.text }}>{agentName}</p>
        <p style={{ margin: '6px 0 0', fontSize: 13, color: theme.subtext }}>Enter your email to start chatting</p>
      </div>
      <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          style={{
            width: '100%', boxSizing: 'border-box',
            padding: '12px 14px', borderRadius: 10,
            background: theme.surface, border: `1px solid ${theme.border}`,
            color: theme.text, fontSize: 14, outline: 'none',
          }}
        />
        {error && <p style={{ margin: 0, fontSize: 12, color: '#f87171' }}>{error}</p>}
        <button type="submit" disabled={loading} style={{
          padding: '12px', borderRadius: 10, border: 'none', cursor: 'pointer',
          background: theme.accent, color: theme.accentText, fontWeight: 700, fontSize: 14,
          opacity: loading ? 0.6 : 1,
        }}>
          {loading ? 'Starting…' : 'Start Chat'}
        </button>
      </form>
    </div>
  );
};

// ─── Main Widget ──────────────────────────────────────────────────────────────

/**
 * ChatWidget
 *
 * @param {string}  publicToken   - The org's SDK public token (from IAM dashboard)
 * @param {string}  agentUrl      - Base URL of the agent-api (e.g. "https://api.yoursite.com")
 * @param {string}  [agentName]   - Display name shown in the widget header
 * @param {object}  [theme]       - Override any default theme tokens
 * @param {string}  [position]    - "right" | "left" (default "right")
 */
export const ChatWidget = ({
  publicToken,
  agentUrl = 'http://localhost:8000',
  agentName = 'Support',
  theme: themeOverride = {},
  position = 'right',
}) => {
  const theme = { ...defaultTheme, ...themeOverride };
  injectSpin();

  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [guestToken, setGuestToken] = useState(null);
  const [messages, setMessages] = useState([{ role: 'agent', content: `Hi! I'm ${agentName}. How can I help you today?` }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [wsStatus, setWsStatus] = useState('idle'); // idle | connecting | open | closed
  const [isEscalated, setIsEscalated] = useState(false);

  const wsRef = useRef(null);
  const bottomRef = useRef(null);

  // ── Restore session from sessionStorage ──────────────────────────────────
  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { sessionId: sid, guestToken: tok, msgs } = JSON.parse(saved);
        // Validate token not expired
        const { exp } = decodeJwt(tok);
        if (exp && exp * 1000 > Date.now()) {
          setSessionId(sid);
          setGuestToken(tok);
          if (msgs?.length) setMessages(msgs);
        } else {
          sessionStorage.removeItem(STORAGE_KEY);
        }
      } catch { sessionStorage.removeItem(STORAGE_KEY); }
    }
  }, []);

  // ── Persist messages + session ──────────────────────────────────────────
  useEffect(() => {
    if (sessionId && guestToken) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ sessionId, guestToken, msgs: messages }));
    }
  }, [messages, sessionId, guestToken]);

  // ── Auto scroll ─────────────────────────────────────────────────────────
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  // ── WebSocket connection ─────────────────────────────────────────────────
  const connectWs = useCallback((sid, tok) => {
    if (wsRef.current) wsRef.current.close();
    const wsUrl = agentUrl.replace(/^http/, 'ws');
    const ws = new WebSocket(`${wsUrl}/ws/customer/${sid}?token=${tok}`);
    wsRef.current = ws;
    setWsStatus('connecting');

    ws.onopen = () => setWsStatus('open');
    ws.onclose = () => setWsStatus('closed');
    ws.onerror = () => setWsStatus('closed');

    ws.onmessage = (evt) => {
      const payload = JSON.parse(evt.data);
      if (payload.type === 'typing') { setIsTyping(true); return; }
      setIsTyping(false);

      if (payload.type === 'agent_message') {
        setMessages(prev => [...prev, { role: payload.role, content: payload.content }]);
        if (payload.role === 'human_agent') setIsEscalated(true);
      }
      if (payload.type === 'info') {
        setMessages(prev => [...prev, { role: 'agent', content: payload.content }]);
      }
    };
  }, [agentUrl]);

  // ── Connect WS when session is ready ────────────────────────────────────
  useEffect(() => {
    if (sessionId && guestToken && isOpen) {
      connectWs(sessionId, guestToken);
    }
    return () => { wsRef.current?.close(); };
  }, [sessionId, guestToken, isOpen, connectWs]);

  // ── Session init (called from EmailGate) ────────────────────────────────
  const handleEmailSubmit = async (email) => {
    const res = await fetch(`${agentUrl}/api/v1/chat/session/init`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        public_token: publicToken,
        email,
        origin: typeof window !== 'undefined' ? window.location.origin : '',
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to authenticate. Check your public token and allowed domains.');
    }
    const data = await res.json();
    setSessionId(data.session_id);
    setGuestToken(data.guest_token);
  };

  // ── Send message ─────────────────────────────────────────────────────────
  const handleSend = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || wsRef.current?.readyState !== WebSocket.OPEN) return;
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    wsRef.current.send(JSON.stringify({ type: 'message', content: text }));
    setInput('');
  };

  // ── Layout ───────────────────────────────────────────────────────────────
  const posStyle = position === 'left'
    ? { left: '1.5rem', right: 'auto' }
    : { right: '1.5rem', left: 'auto' };

  return (
    <div style={{ position: 'fixed', bottom: '1.5rem', zIndex: 9999, fontFamily: theme.fontFamily, ...posStyle }}>

      {/* Chat Window */}
      {isOpen && (
        <div style={{
          width: 360, height: 540,
          background: theme.bg,
          border: `1px solid ${theme.border}`,
          borderRadius: theme.radius,
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
          marginBottom: 12,
        }}>
          {/* Header */}
          <div style={{
            padding: '14px 16px',
            background: theme.surface,
            borderBottom: `1px solid ${theme.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: theme.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" fill="none" stroke={theme.accentText} strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: theme.text }}>{agentName}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: isEscalated ? '#34d399' : wsStatus === 'open' ? theme.accent : '#6b7280', display: 'inline-block' }} />
                  <span style={{ fontSize: 11, color: theme.subtext }}>
                    {isEscalated ? 'Human agent' : wsStatus === 'open' ? 'AI online' : 'Connecting…'}
                  </span>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: theme.subtext, cursor: 'pointer', fontSize: 20, lineHeight: 1, padding: 4 }}>×</button>
          </div>

          {/* Body */}
          {!sessionId ? (
            <EmailGate onSubmit={handleEmailSubmit} theme={theme} agentName={agentName} />
          ) : (
            <>
              <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {messages.map((m, i) => <Message key={i} msg={m} theme={theme} />)}
                {isTyping && (
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <div style={{ background: theme.botBubble, padding: '10px 14px', borderRadius: '16px 16px 16px 4px' }}>
                      <TypingIndicator color={theme.subtext} />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} style={{ padding: '12px 14px', borderTop: `1px solid ${theme.border}`, display: 'flex', gap: 8 }}>
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={wsStatus === 'open' ? 'Type a message…' : 'Connecting…'}
                  disabled={wsStatus !== 'open'}
                  style={{
                    flex: 1,
                    background: theme.surface,
                    border: `1px solid ${theme.border}`,
                    borderRadius: 10, padding: '10px 12px',
                    color: theme.text, fontSize: 13, outline: 'none',
                    opacity: wsStatus !== 'open' ? 0.5 : 1,
                  }}
                />
                <button type="submit" disabled={!input.trim() || wsStatus !== 'open'} style={{
                  padding: '10px 14px', borderRadius: 10, border: 'none',
                  background: theme.accent, color: theme.accentText,
                  cursor: 'pointer', fontWeight: 700, fontSize: 13,
                  opacity: !input.trim() || wsStatus !== 'open' ? 0.4 : 1,
                }}>
                  ↑
                </button>
              </form>

              {/* Powered by footer */}
              <div style={{ padding: '6px 14px 10px', textAlign: 'center' }}>
                <span style={{ fontSize: 10, color: theme.subtext, opacity: 0.5 }}>Powered by Company Assist</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Launcher Button */}
      <button
        onClick={() => setIsOpen(prev => !prev)}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        style={{
          width: 60, height: 60, borderRadius: '50%',
          background: theme.accent, border: 'none', cursor: 'pointer',
          boxShadow: '0 6px 20px rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: theme.accentText, transition: 'transform 0.2s, box-shadow 0.2s',
          float: position === 'left' ? 'left' : 'right',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.08)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.4)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)'; }}
      >
        {isOpen ? (
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        ) : (
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        )}
      </button>
    </div>
  );
};

export default ChatWidget;
