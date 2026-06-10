# Spectre Vault

An AI-powered agentic second brain with autonomous agents, 3D knowledge graph, and local inference. Built with Next.js + TypeScript.

## Agents

| Agent | Color | What it does |
|-------|-------|-------------|
| 📊 Analyst | Blue | Statistical modelling, anomaly detection, data batch processing |
| 🤝 Negotiator | Green | Nash equilibrium modelling, strategy trees, BATNA analysis |
| 🔍 Researcher | Purple | Paper indexing, concept extraction, citation networks |
| 💬 Communicator | Amber | Message framing, tone calibration, NVC, AIDA frameworks |

## Quick start

```bash
# 1. Clone and install
git clone https://github.com/YOUR_USERNAME/spectre-vault
cd spectre-vault
npm install

# 2. Set up env
cp .env.example .env.local

# 3. Start Ollama for local dev (free, no API key)
ollama serve
ollama pull deepseek-r1:70b

# 4. Run
npm run dev
# → http://localhost:3000
```

## Standalone demo

Open `spectre-vault.html` directly in any browser — no server needed. Includes the full dashboard UI with 3D knowledge graph (pure Canvas 2D, no WebGL), agent performance panel, terminal interface, and chat panel.

## Local dev workflow

```bash
alias vault="cd ~/projects/spectre-vault && code . && npm run dev"
```

Add to `~/.bashrc` or `~/.zshrc`. Type `vault` to open VSCodium + start dev server.

## Deploy to Vercel

```bash
npm i -g vercel
vercel link
git push  # auto-deploys on every push
```

## Adding a new agent

1. Add the agent ID to `src/types/index.ts`
2. Create `src/lib/agents/your-agent.ts` extending `BaseAgent`
3. Register it in `src/lib/agents/registry.ts`
4. Add a route in `src/app/agents/your-agent/page.tsx`
5. Add it to the sidebar and dashboard grid

## Architecture

```
Dashboard (Next.js App Router)
├── Sidebar + Activity feed
├── Agent grid (dashboard home)
└── Agent chat windows (one per agent)

Agent system
├── BaseAgent — streaming, event emission, model routing
├── EventBus — agents notify dashboard + each other
├── AgentRegistry — central config + initialization
└── Model adapter — Ollama / Anthropic / OpenAI / OpenRouter

Store (Zustand + localStorage)
├── Agent states (messages, status, config)
├── Knowledge base (342 nodes, Qdrant vector store)
├── Tasks + Projects
└── Activity feed

Knowledge Graph (spectre-vault.html)
├── 3D force-directed layout (pure Canvas 2D projection)
├── 28 nodes across 6 concept clusters
├── Drag to rotate · Scroll to zoom · Auto-rotation
└── Hover tooltips with node metadata
```

## Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Zustand
- **AI**: Ollama (local), Anthropic, OpenAI, OpenRouter via model adapter
- **DB**: Supabase + pgvector
- **Inference**: DeepSeek-R1 70B (local via Ollama)
