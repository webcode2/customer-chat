# @webcode2/chat-widget

> Embeddable AI customer service chat widget with live human agent handoff.

[![npm version](https://img.shields.io/npm/v/@webcode2/chat-widget)](https://www.npmjs.com/package/@webcode2/chat-widget)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## Features

- 🤖 **AI-powered** — connects to your LangGraph RAG agent backend
- 🧑‍💼 **Live human handoff** — escalates to your team via WebSocket when the AI can't help
- 📧 **Email gate** — customers identify themselves before chatting (for tracking)
- 🎨 **Fully themeable** — override any colour, font, or radius via the `theme` prop
- 💾 **Session persistence** — resumes the same chat on page refresh (sessionStorage)
- 📦 **Zero stylesheet** — all styles are inline; no CSS import needed
- ⚛️ **React peer dep** — works with any React 17+ application

---

## Installation

### Via npm (after publishing)

```bash
npm install @webcode2/chat-widget
# or
yarn add @webcode2/chat-widget
```

### Directly from GitHub (no npm publish needed)

```bash
# Using gitpkg — installs directly from the standalone repo
npm install "https://gitpkg.now.sh/webcode2/customer-chat?main"

# Or pin to a specific commit/tag
npm install "https://gitpkg.now.sh/webcode2/customer-chat?abc1234"
```

### Via CDN (script tag — no build step)

```html
<!-- Add AFTER your React + ReactDOM scripts -->
<script src="https://cdn.jsdelivr.net/gh/webcode2/customer-chat@main/dist/chat-widget.umd.cjs"></script>
<script>
  const { createRoot } = ReactDOM;
  const { ChatWidget } = ChatWidgetSDK;
  createRoot(document.getElementById('chat-root')).render(
    React.createElement(ChatWidget, {
      publicToken: 'YOUR_PUBLIC_TOKEN',
      agentUrl: 'https://api.yoursite.com',
    })
  );
</script>
```

---

## Quick Start

### 1. Get your Public Token

Log into your **Company Dashboard** → **SDK & API Key** → copy your `Public Token`.

### 2. Whitelist your domain

In the same page, add your site's domain (e.g. `mycorp.com`) to the **Allowed Domains** list.

### 3. Embed the widget

```jsx
import { ChatWidget } from '@webcode2/chat-widget';

function App() {
  return (
    <>
      {/* ...your app... */}
      <ChatWidget
        publicToken="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
        agentUrl="https://api.yoursite.com"
        agentName="Acme Support"
      />
    </>
  );
}
```

That's it. The widget handles everything else — email capture, session management, AI routing, and live agent handoff.

---

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `publicToken` | `string` | ✅ | — | Your org's SDK public token from the dashboard |
| `agentUrl` | `string` | ✅ | `http://localhost:8000` | Base URL of your `agent-api` backend |
| `agentName` | `string` | — | `"Support"` | Display name shown in the widget header |
| `theme` | `object` | — | See below | Override any design tokens |
| `position` | `"right" \| "left"` | — | `"right"` | Which corner to anchor the widget |

### Theme tokens

```js
{
  accent:     '#10b981',   // Launcher button + user message bubbles
  accentText: '#ffffff',   // Text on accent-colored elements
  bg:         '#0f172a',   // Widget background
  surface:    '#1e293b',   // Header + input background
  text:       '#f1f5f9',   // Primary text
  subtext:    '#94a3b8',   // Secondary/muted text
  border:     'rgba(255,255,255,0.08)',
  botBubble:  '#1e293b',   // AI message bubble background
  userBubble: '#10b981',   // Customer message bubble background
  radius:     '16px',      // Widget corner radius
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
}
```

---

## How It Works

```
Customer's Browser                    Your Backend
─────────────────────                 ─────────────────────────────────
1. Widget loads                       
2. Customer enters email              
3. POST /chat/session/init ─────────► Validates public_token + domain
                          ◄─────────  Returns guest JWT + session_id
4. WS /ws/customer/{sid} ──────────► WebSocket accepted
5. Customer sends message ──────────► Routes to LangGraph AI agent
6. AI reply ◄──────────────────────── 
7. AI escalates ────────────────────► Publishes to inbox:{org_id}
8. Agent replies in Dashboard ──────► Published to chat:{session_id}
9. Customer receives reply ◄─────────
```

---

## Development

```bash
cd clients/sdk

# Install deps
npm install

# Start Vite dev server with the demo page
VITE_PUBLIC_TOKEN=your-token npm run dev

# Build the library
npm run build
# Outputs: dist/chat-widget.js (ESM) + dist/chat-widget.umd.cjs (UMD)
```

---

## Publishing to npm

```bash
# Bump version in package.json first, then:
npm publish --access public
```

---

## License

MIT © Abs / Company Engineering
