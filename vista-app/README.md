# Vista AI-Human Factor - web panel

A single web dashboard of the human factor risk decision support platform.

> **A copy of the previous version of the prototype** (with a risk dashboard, analytics on the main page, the old menu) is saved in the `vista-app-backup` folder at the root of the repository. Run: `cd vista-app-backup && npm run dev`.

## Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend:** Next.js API routes (chat, RAG, simulator)
- **Data:** schema in `lib/db/schema.sql` (PostgreSQL/SQLite)

## Modules

1. **Root Cause Analysis (RCA)** - analysis of the causes of incidents, tags, corrective actions
2. **Employee CoPilot** - employee profile, tips, voluntary messages
3. **Human Factor Calculator** - process/employee graphs, risk and cost assessments
4. **Real-time Anomalies Detector** - event stream, Early Warning, Root-Cause Assistant
5. **Digital Twin & Strategy Simulator** - live monitoring, “what if” scenarios

## Launch

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API

- `POST /api/chat` — chat with AI bot (body: `{ "message": "..." }`)
- `POST /api/rag` — search the knowledge base (body: `{ "query": "..." }`)
- `POST /api/simulator` — scenario simulator (body: `{ "scenarioId": "...", "params": {} }`)

## Navigation

- **Top menu:** Products, About Us, Human Factor Wiki. Logo - go to the main page.
- **Side menu (expands on the left):** Modules (RCA, Employee CoPilot, HF-Calculator, Real-time Anomaly Detector, Digital Twin & Strategic Simulator), Management (Analytics, Risk Management, Reports).
- **Profile** (upper right corner): opens a modal window with user data and metrics.

Colors: main green gamma (#638e59, #79A471, #8db881, #b5d1ad, #3b692f, #165b00, #034605, #95c740), background #f6f6f6, dirty orange accent #E4BA6A.
