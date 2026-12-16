<div align="center">
  <img src="public/social/og-image.png" alt="Outpost Banner" width="720" />

  <h1>Outpost</h1>
  <p>
    <strong>An AI-native collaborative workspace where rich-text docs, an infinite architecture canvas, and an agent work side by side in real time.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.5-black?style=flat-square&logo=next.js" alt="Next.js 16.5" />
    <img src="https://img.shields.io/badge/React-19.3-149eca?style=flat-square&logo=react" alt="React 19.3" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?style=flat-square&logo=tailwindcss" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/tldraw-5.7-f5913d?style=flat-square" alt="tldraw 5.7" />
    <img src="https://img.shields.io/badge/BlockNote-0.58-1f2937?style=flat-square" alt="BlockNote 0.58" />
    <img src="https://img.shields.io/badge/Prisma-7-2d3748?style=flat-square&logo=prisma" alt="Prisma 7" />
    <img src="https://img.shields.io/badge/Supabase-Realtime-3ecf8e?style=flat-square&logo=supabase" alt="Supabase" />
    <img src="https://img.shields.io/badge/Clerk-Auth_%26_Orgs-6c47ff?style=flat-square&logo=clerk" alt="Clerk" />
  </p>

  <p>
    <a href="#screenshots">Screenshots</a> ·
    <a href="#features">Features</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#tech-stack">Tech Stack</a> ·
    <a href="#project-structure">Project Structure</a> ·
    <a href="#getting-started">Getting Started</a>
  </p>
</div>

---

## Overview

**Outpost** brings structured writing, visual system design, and an AI workspace agent into one dark-mode-first collaborative environment. Instead of copying code or diagrams out of a disconnected chat sidebar, the agent inspects the live state of your workspace and directly creates, updates, and connects shapes, ERD tables, and blocks alongside your team.

---

## Screenshots

<div align="center">
  <img src="public/videos/hero-poster.jpg" alt="Outpost Workspace — Live ERD Entity Tables, Multiplayer Cursors, and Streaming Agent Panel" width="100%" />
  <p><sub>Live Outpost workspace: custom ERD <code>entity-table</code> shapes with row-snapped relationships, multiplayer presence cursors, and the streaming AI agent executing canvas tool calls shape by shape.</sub></p>
</div>

<details>
<summary>Brand &amp; Visual Identity Assets</summary>
<br />
<div align="center">
  <img src="public/brand/logo-navbar-dark.png" alt="Outpost Navbar Logo" height="64" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="public/brand/mascot-dark.png" alt="Outpost Mascot" height="64" />
</div>
</details>

---

## Features

### 1. Unified Split Workspace (`Document` | `Both` | `Canvas`)
- Switch seamlessly between **Document**, **Canvas**, or split **Both** view using URL query state (`?view=doc`, `?view=canvas`) inside resizable panels (`react-resizable-panels`).
- Inline workspace renaming (`EditableWorkspaceName`) and personal or organization-scoped workspaces via Clerk Organizations.

### 2. Custom ERD `EntityTable` Shape (`components/EntityTable/`)
Built directly on tldraw v5's `BaseBoxShapeUtil`:
- **Database table UI**: Dark card with an amber header, column rows (`name`, `dataType`), and `PK` / `FK` badges.
- **Locked row-driven height**: Height always equals `TABLE_HEADER_HEIGHT + Math.max(1, rows.length) * TABLE_ROW_HEIGHT`, so only width is resizable (`resizeBox` with fixed `minHeight`/`maxHeight`).
- **Inline editing**: Double-click the table to rename `tableName`, add rows, edit any row's column name and `dataType`, toggle `PK`/`FK`, or delete rows.
- **Add Table toolbar action**: `AddTableButton` pinned to the top of tldraw's vertical toolbar drops a starter table (`id uuid PK`, `created_at timestamptz`) centered in the current viewport.
- **Row-level arrow snapping**: `registerEntityTableArrowSnapping` hooks `editor.sideEffects` (`binding` create/change) and `getHandleSnapGeometry` so relationship arrows snap to the nearest column row's left/right edge via `rowAnchorY`.

### 3. Real-Time Multiplayer Sync & Persistence
- **Canvas (`CanvasEditor.tsx`)**: Real-time multiplayer cursors, avatars, and state synced via `@tldraw/sync` (`useSyncDemo`), with debounced full-snapshot persistence to PostgreSQL (`actions/canvas.ts`).
- **Docs (`DocEditor.tsx`, `lib/supabase-yjs-provider.tsx`)**: BlockNote collaborative editing backed by Yjs CRDTs (`@blocknote/core/yjs`), synced across peers via a custom **Supabase Realtime Broadcast** provider (`SupabaseYjsProvider`) for document updates and awareness cursors, and merged transactionally in Postgres with `Y.mergeUpdates` (`SELECT ... FOR UPDATE` in `actions/docs.ts`).

### 4. Streaming AI Workspace Agent (`app/api/agent/route.ts`)
- Powered by **Vercel AI SDK** (`ai` v7, `@ai-sdk/react`, `@ai-sdk/google`) running Google Gemini (`gemini-3.5-flash-lite`) with reasoning thoughts enabled (`sendReasoning: true`).
- **Client-side tool execution**: The server streams tool calls defined in `lib/agent-tools.ts`, and `useWorkspaceAgentChat` executes them directly against the live `tldraw` `Editor` (`lib/agent-canvas.ts`):
  - Basic shapes & diagrams: `createRectangle`, `createEllipse`, `createText`, `createArrow`, `updateShape`, `deleteShape`
  - ERD modeling: `createEntityTable`, `addColumn`, `updateColumn`, `removeColumn`, `connectRelationship` (binding arrows straight to matching column rows)
  - Document tools schema (`lib/agent-tools.ts`): `insertDocContent`, `updateDocBlock`, `deleteDocBlocks`, `replaceDoc`

### 5. Dashboard, Prompt Launcher & Kanban Board
- **Dashboard (`app/(main)/dashboard/page.tsx`)**: Prompt-first `DashboardPrompt` creates a workspace from natural language and opens it with `?prompt=...`, alongside recent workspaces.
- **Kanban Board (`app/(main)/workspaces/`)**: Drag-and-drop workspace board (`@hello-pangea/dnd`) across `Planning`, `In progress`, `In review`, and `Done` columns, with create/delete confirmation dialogs.

### 6. Read-Only Public Sharing & Client-Side PDF Export
- **Public Share Links (`ShareDialog.tsx`, `app/shared/[token]/page.tsx`)**: Toggleable read-only `/shared/<token>` snapshots generated with `crypto.randomBytes(24).toString("base64url")`, one-click copy/reset (`setWorkspaceSharing`), `noindex` robots metadata, and read-only `DocViewer` (`editable={false}`) + `CanvasViewer` (`isReadonly: true`, `zoomToFit`).
- **Lazy-Loaded PDF Exports (`ShareDialog.tsx`)**:
  - **Doc PDF**: Dynamically imports `@blocknote/xl-pdf-exporter/react-pdf` + `@react-pdf/renderer` only when clicked.
  - **Canvas PDF**: Dynamically imports `jspdf` and exports a 2× PNG snapshot via `editor.toImageDataUrl` sized 1:1 to a single PDF page.

---

## Architecture

### System Overview

```mermaid
flowchart TB
  subgraph Client["Browser Client (Next.js App Router + React 19)"]
    UI["Workspace Shell<br/>Doc | Both | Canvas"]
    DocEd["DocEditor<br/>(BlockNote + Yjs)"]
    CanvasEd["CanvasEditor<br/>(tldraw + EntityTableShapeUtil)"]
    AgentUI["AgentChatPanel + useWorkspaceAgentChat<br/>(useChat + client tool runner)"]
    Export["ShareDialog<br/>(Lazy PDF Export: react-pdf / jsPDF)"]
  end

  subgraph Realtime["Real-Time Collaboration Layer"]
    SupaRT["Supabase Realtime Broadcast<br/>(SupabaseYjsProvider: doc + awareness)"]
    TldrawSync["@tldraw/sync Room<br/>(Cursors, presence, shape sync)"]
  end

  subgraph Server["Next.js 16 Server"]
    Proxy["proxy.ts<br/>(Clerk Route Protection)"]
    Actions["Server Actions<br/>(workspace, docs, canvas, usage, check-user)"]
    AgentAPI["/api/agent Route Handler<br/>(streamText + Gemini)"]
  end

  subgraph Data["Persistence, Auth & AI"]
    PG[("PostgreSQL<br/>(Prisma 7 + @prisma/adapter-pg)")]
    Clerk["Clerk<br/>(Auth, Orgs, Billing)"]
    Gemini["Google Gemini API<br/>(@ai-sdk/google)"]
  end

  UI --> DocEd
  UI --> CanvasEd
  UI --> AgentUI
  UI --> Export

  DocEd <-->|"Yjs updates & awareness"| SupaRT
  CanvasEd <-->|"tldraw sync"| TldrawSync

  DocEd -->|"saveDocContent (Y.mergeUpdates)"| Actions
  CanvasEd -->|"saveCanvasContent (JSON snapshot)"| Actions
  AgentUI -->|"POST /api/agent + canvasContext"| AgentAPI

  Proxy --> Actions
  Proxy --> AgentAPI
  Actions --> PG
  Actions --> Clerk
  AgentAPI --> Clerk
  AgentAPI --> PG
  AgentAPI <-->|"Streaming text + tool calls"| Gemini
```

### AI Agent Tool Execution Flow

```mermaid
sequenceDiagram
  actor User
  participant Chat as useWorkspaceAgentChat
  participant API as POST /api/agent
  participant LLM as Gemini (@ai-sdk/google)
  participant Canvas as lib/agent-canvas.ts (tldraw Editor)

  User->>Chat: Prompt ("Design a users & posts ERD")
  Chat->>API: messages + workspaceId + summarizeCanvas(editor)
  API->>API: checkUser() + canAccessWorkspace() + getPromptUsage()
  API->>LLM: streamText(system + context + agentToolsDefs)
  LLM-->>API: Tool calls (createEntityTable, connectRelationship, ...)
  API-->>Chat: Stream tool calls to client
  Chat->>Canvas: executeCanvasTool(editor, idMap, toolName, input)
  Canvas->>Canvas: Create EntityTable & row-anchored arrows live
  Chat->>Chat: chat.addToolOutput({ tool, toolCallId, output })
  Chat->>API: Auto-resubmit (lastAssistantMessageIsCompleteWithToolCalls)
  API->>LLM: Continue with tool outputs
  LLM-->>Chat: Final summary reply
```

### Database Schema (`prisma/schema.prisma`)

```mermaid
erDiagram
  User ||--o{ Workspace : creates
  User ||--o{ AgentPrompt : sends
  Workspace ||--o| Doc : owns
  Workspace ||--o| Canvas : owns
  Workspace ||--o{ AgentPrompt : tracks

  User {
    string id PK
    string clerkId UK
    string email UK
    string name
    string imageUrl
  }

  Workspace {
    string id PK
    string name
    string description
    string creatorId FK
    string clerkOrgId
    WorkSpaceStatus status
    float position
    string shareToken UK
  }

  Doc {
    string id PK
    string workspaceId UK
    json content
    bytes yjsState
  }

  Canvas {
    string id PK
    string workspaceId UK
    json content
  }

  AgentPrompt {
    string id PK
    string ownerId
    string userId FK
    string workspaceId FK
    datetime createdAt
  }
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Language** | Next.js `16.5.1` (App Router, Turbopack, `proxy.ts`), React `19.3.1`, TypeScript `5` |
| **Styling & UI** | Tailwind CSS `v4`, `shadcn` / `radix-ui`, `lucide-react`, `sonner`, `tw-animate-css`, `react-resizable-panels` |
| **Fonts** | `Geist`, `Geist_Mono`, `Bricolage_Grotesque` (`next/font/google`) |
| **Canvas & Custom Shapes** | `tldraw` `5.7.0`, `@tldraw/sync` `5.7.0`, custom `EntityTableShapeUtil` |
| **Rich-Text Editor & Sync** | `@blocknote/core` / `@blocknote/react` / `@blocknote/mantine` `0.58.0`, `yjs` `13.6.33`, `y-prosemirror`, `y-protocols`, `@supabase/supabase-js` |
| **AI & Tooling** | Vercel AI SDK (`ai` `7.1.5`, `@ai-sdk/react`, `@ai-sdk/google`), `zod` `4.6.7` |
| **Database & ORM** | PostgreSQL (Supabase), Prisma `7.10.1` (`@prisma/client`, `@prisma/adapter-pg`, `prisma7.config.ts`) |
| **Auth & Billing** | `@clerk/nextjs` `7.9.2`, `@clerk/ui`, Clerk Organizations & Billing |
| **PDF Export & DnD** | `@blocknote/xl-pdf-exporter` `0.58.0`, `@react-pdf/renderer`, `jspdf`, `@hello-pangea/dnd` |

---

## Project Structure

```text
outpost/
├── actions/                  # Server Actions (workspace CRUD/sharing, docs, canvas, usage, check-user)
├── app/
│   ├── _components/          # Landing page surface mockups
│   ├── _data/                # Typed landing page copy (app/_data/landing.ts)
│   ├── (main)/
│   │   ├── dashboard/        # Prompt launcher & recent workspaces
│   │   ├── workspaces/       # Drag-and-drop org Kanban board
│   │   └── workspace/[id]/   # Split Doc + Canvas workspace, ShareDialog, AgentChatPanel
│   ├── api/agent/            # Streaming Gemini Route Handler (POST /api/agent)
│   ├── shared/[token]/       # Public read-only workspace viewer (noindex)
│   ├── globals.css           # Dark palette + topo-bg, survey-frame, scroll-tilt utilities
│   ├── layout.tsx            # Root layout, fonts, ClerkProvider, UpgradeDialogeProvider
│   └── page.tsx              # Marketing landing page
├── components/
│   ├── EntityTable/          # Custom tldraw ERD shape, UI, AddTableButton, arrow row-snapping
│   ├── ui/                   # shadcn / Radix primitives
│   ├── DocEditor.tsx         # Collaborative BlockNote editor + Supabase Yjs sync
│   ├── DocViewer.tsx         # Read-only BlockNote viewer for /shared/[token]
│   ├── DocEditorLoader.tsx   # Dynamic ssr:false loaders for DocEditor & DocViewer
│   ├── PlanButton.tsx        # Monthly prompt usage meter & plan status pill
│   ├── SiteHeader.tsx        # Fixed navbar with Clerk auth & org switcher
│   └── UpgradeDialoge.tsx    # Clerk PricingTable upgrade modal
├── hooks/                    # use-collaborative-doc, use-workspace-agent-chat, use-fetch
├── lib/
│   ├── agent-canvas.ts       # Canvas summarization & client-side tldraw tool execution
│   ├── agent-tools.ts        # Zod schemas for canvas & doc AI tools
│   ├── billing.ts            # Clerk entitlements & monthly AgentPrompt usage
│   ├── blacknote.theme.ts    # Custom dark BlockNote theme aligned with globals.css
│   ├── prisma.ts             # PrismaClient singleton using @prisma/adapter-pg
│   ├── supabase-yjs-provider.tsx # Custom Yjs provider over Supabase Realtime Broadcast
│   └── workspace-*.ts        # Access control, org/user scoping, status helpers
├── prisma/
│   └── schema.prisma         # User, Workspace, Doc, Canvas, AgentPrompt models
├── public/                   # Brand logos, mascot, topo.svg texture, hero video & poster
└── proxy.ts                  # Clerk route protection middleware
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** 20+ (22+ recommended)
- A **PostgreSQL** database (e.g., Supabase)
- A **Clerk** application (with Organizations enabled if using team boards)
- A **Supabase** project (for Realtime Broadcast doc sync)
- A **Google AI Studio** API key (for Gemini)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file at the project root:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# PostgreSQL (Supabase / Prisma)
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# Supabase Realtime (Yjs Doc Sync)
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."

# Google Gemini (@ai-sdk/google)
GOOGLE_GENERATIVE_AI_API_KEY="AIza..."
```

### 4. Set Up the Database

Push the Prisma schema and generate the Prisma client:

```bash
npx prisma7 db push
npx prisma7 generate
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server (Turbopack) |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the project |

---

<div align="center">
  <sub>Made with 😂 by Vishal</sub>
</div>
