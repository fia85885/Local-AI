<p align="center">
  <img src="nextjs_space/public/favicon.svg" width="60" height="60" alt="FAK AI Logo" />
</p>

<h1 align="center">FAK AI — Local AI Platform</h1>

<p align="center">
  <strong>A premium, privacy-first AI chat platform that runs entirely on your machine.</strong><br/>
  Built with Next.js 14, Prisma, Ollama, and a stunning dark-mode UI.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js" />
  <img src="https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-5.2-3178C6?style=flat-square&logo=typescript" />
  <img src="https://img.shields.io/badge/Prisma-6.7-2D3748?style=flat-square&logo=prisma" />
  <img src="https://img.shields.io/badge/Tailwind-3.3-06B6D4?style=flat-square&logo=tailwindcss" />
  <img src="https://img.shields.io/badge/Ollama-Local_LLMs-white?style=flat-square" />
</p>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [API Reference](#-api-reference)
- [Getting Started](#-getting-started)
- [Running the App](#-running-the-app)
- [Configuration](#%EF%B8%8F-configuration)
- [How It Works](#-how-it-works)
- [UI Components](#-ui-components)
- [Custom Hooks](#-custom-hooks)
- [Design System](#-design-system)
- [Scripts & Testing](#-scripts--testing)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

**FAK AI** is a full-stack, self-hosted AI chat platform designed for users who care about **privacy** and **local inference**. It connects to [Ollama](https://ollama.ai) running on your machine to provide ChatGPT-like experiences without sending any data to external servers.

The platform features:
- Real-time **streaming chat** with any Ollama model
- **Custom AI agents** with system prompts & configurable behavior
- **File uploads** (PDF, TXT, CSV, JSON, MD) with automatic text extraction for context-aware conversations
- **Image generation** via Stable Diffusion prompt models + Pollinations API
- **PDF report generation** from AI-generated markdown content
- A beautiful, responsive **glassmorphism UI** with light/dark themes
- **System performance dashboard** with real-time charts

All conversations, agents, and settings are stored in a local **SQLite database** — nothing ever leaves your machine.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 💬 **Streaming Chat** | Real-time token-by-token streaming via Server-Sent Events |
| 🤖 **Custom Agents** | Create agents with custom system prompts, models, and temperatures |
| 📁 **File Upload & RAG** | Upload PDFs, TXT, CSV, JSON, MD — text is extracted and injected as context |
| 🖼️ **Image Generation** | Stable Diffusion prompt engineering → Pollinations AI image generation |
| 📄 **PDF Export** | Generate downloadable PDF reports from AI-generated markdown |
| 📊 **Performance Dashboard** | Real-time system metrics (CPU, RAM, GPU, VRAM) with animated charts |
| 🎨 **Theme System** | Light, dark, and system themes with smooth transitions |
| 🔧 **Model Management** | Pull, delete, and switch between Ollama models from the UI |
| ⚙️ **Configurable Settings** | Ollama URL, default temperature, context length, font size |
| 🔍 **Chat Search** | Search through conversation history in the sidebar |
| 🧠 **Conversation Memory** | Full conversation history persisted in SQLite via Prisma |
| 🔒 **100% Private** | Zero data leaves your machine — everything runs locally |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          BROWSER (Client)                           │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌──────────────────┐   │
│  │ AppShell  │  │ Sidebar  │  │  TopBar   │  │   Chat / Views   │   │
│  │          │  │          │  │           │  │                  │   │
│  │ Router & │  │ Nav +    │  │ Model     │  │ • ChatView       │   │
│  │ State    │  │ History  │  │ Selector  │  │ • ModelsView     │   │
│  │ Manager  │  │ Search   │  │ Theme     │  │ • AgentsView     │   │
│  │          │  │          │  │ Toggle    │  │ • DashboardView  │   │
│  │          │  │          │  │           │  │ • SettingsView   │   │
│  └──────────┘  └──────────┘  └───────────┘  └──────────────────┘   │
│       │              │              │                │               │
│       └──────────────┴──────────────┴────────────────┘               │
│                              │                                       │
│                    Custom React Hooks                                │
│              ┌───────────────┼────────────────┐                      │
│              │               │                │                      │
│        useOllama      useConversations   useSettings                 │
│        (status +      (CRUD + list)      (read + save)               │
│         models)                                                      │
└──────────────┬───────────────┬────────────────┬──────────────────────┘
               │               │                │
               ▼               ▼                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     NEXT.JS API ROUTES (Server)                     │
│                                                                     │
│  /api/ollama/                                                       │
│    ├── status   → GET  — Check Ollama connectivity                  │
│    ├── models   → GET  — List installed models                      │
│    ├── chat     → POST — Stream chat completions (SSE)              │
│    ├── pull     → POST — Pull/download a model (SSE progress)       │
│    └── delete   → DEL  — Remove a model                            │
│                                                                     │
│  /api/conversations/                                                │
│    ├── route    → GET (list) / POST (create)                        │
│    └── [id]/                                                        │
│        ├── route    → GET / DELETE / PATCH                          │
│        └── messages → POST (save msg) / PUT (update images)        │
│                                                                     │
│  /api/agents/                                                       │
│    ├── route    → GET (list) / POST (create)                        │
│    └── [id]/    → GET / PUT / DELETE                                │
│                                                                     │
│  /api/settings/ → GET / PUT                                         │
│  /api/files/parse → POST (multipart file → extracted text)          │
│  /api/generate-image → POST (prompt → Pollinations → base64)       │
└──────────────┬───────────────┬────────────────┬──────────────────────┘
               │               │                │
               ▼               ▼                ▼
┌────────────────────┐  ┌──────────────┐  ┌────────────────────┐
│    Ollama Server    │  │  SQLite DB   │  │  Pollinations AI   │
│  localhost:11434    │  │  (Prisma)    │  │  (Image Gen API)   │
│                     │  │              │  │                     │
│  • LLM inference    │  │ Conversation │  │  External service   │
│  • Model management │  │ Message      │  │  for image gen      │
│  • Streaming output │  │ Agent        │  │  (optional)         │
│                     │  │ Setting      │  │                     │
└─────────────────────┘  └──────────────┘  └─────────────────────┘
```

### Data Flow — Chat Message

```
User types message
       │
       ▼
  ChatInput component
       │
       ├─── File attachments? ──→ POST /api/files/parse ──→ Extract text
       │                                                      │
       ▼                                                      ▼
  ChatView.sendMessage()                              Inject text as context
       │
       ├── Create conversation if new ──→ POST /api/conversations
       │
       ├── Save user message ──→ POST /api/conversations/[id]/messages
       │
       ├── Build Ollama message array (with history + system prompt)
       │
       ▼
  POST /api/ollama/chat  ──→  Ollama API (/api/chat, streaming)
       │
       ▼
  Server-Sent Events (SSE) stream
       │
       ├── Each chunk: { content: "token", done: false }
       │                       │
       │                       ▼
       │              setStreamingContent() → re-render with partial text
       │
       └── Final chunk: { content: "", done: true, messageId: "..." }
                               │
                               ├── Save assistant message to DB
                               ├── Auto-title conversation (if first exchange)
                               │
                               ├── If Stable Diffusion model:
                               │      POST /api/generate-image → display image
                               │
                               └── If PDF Generator model:
                                      generatePdfFromHtml() → download PDF
```

---

## 🛠 Tech Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| [Next.js](https://nextjs.org) | 14.2 | React framework with App Router, API routes |
| [React](https://react.dev) | 18.2 | UI library |
| [TypeScript](https://typescriptlang.org) | 5.2 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 3.3 | Utility-first styling |
| [Framer Motion](https://www.framer.com/motion/) | 10.18 | Animations & transitions |
| [Radix UI](https://www.radix-ui.com) | Various | Accessible headless components |
| [Lucide React](https://lucide.dev) | 0.446 | Icon library |
| [Recharts](https://recharts.org) | 2.15 | Dashboard charts |
| [React Markdown](https://github.com/remarkjs/react-markdown) | 10.1 | Markdown rendering in chat |
| [Sonner](https://sonner.emilkowal.dev) | 1.5 | Toast notifications |
| [next-themes](https://github.com/pacocoursey/next-themes) | 0.3 | Theme management |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| [Prisma](https://prisma.io) | 6.7 | ORM & database migrations |
| [SQLite](https://sqlite.org) | — | Local database (zero setup) |
| [Ollama](https://ollama.ai) | — | Local LLM inference engine |
| [pdf-parse](https://npmjs.com/package/pdf-parse) | 2.4 | Server-side PDF text extraction |
| [jsPDF](https://npmjs.com/package/jspdf) | 4.2 | Client-side PDF generation |
| [html2canvas](https://html2canvas.hertzen.com) | 1.4 | HTML→Canvas for PDF export |

### Typography (Google Fonts)
| Font | Variable | Usage |
|------|----------|-------|
| DM Sans | `--font-sans` | Body text |
| Plus Jakarta Sans | `--font-display` | Headings & titles |
| JetBrains Mono | `--font-mono` | Code & monospace |

---

## 📁 Project Structure

```
Vibecoded/
└── nextjs_space/                   # Main Next.js application
    ├── app/                        # Next.js App Router
    │   ├── layout.tsx              # Root layout (providers, fonts, metadata)
    │   ├── page.tsx                # Home page → renders AppShell
    │   ├── globals.css             # Global styles, CSS variables, prose styles
    │   └── api/                    # Server-side API routes
    │       ├── ollama/
    │       │   ├── status/route.ts # GET  — Ollama health check
    │       │   ├── models/route.ts # GET  — List installed models
    │       │   ├── chat/route.ts   # POST — Streaming chat (SSE)
    │       │   ├── pull/route.ts   # POST — Download model (SSE progress)
    │       │   └── delete/route.ts # DEL  — Delete a model
    │       ├── conversations/
    │       │   ├── route.ts        # GET (list) / POST (create)
    │       │   └── [id]/
    │       │       ├── route.ts    # GET / DELETE / PATCH
    │       │       └── messages/
    │       │           └── route.ts # POST (create) / PUT (update images)
    │       ├── agents/
    │       │   ├── route.ts        # GET (list) / POST (create)
    │       │   └── [id]/route.ts   # GET / PUT / DELETE
    │       ├── settings/route.ts   # GET / PUT
    │       ├── files/parse/route.ts # POST — Parse uploaded files
    │       └── generate-image/route.ts # POST — Image generation proxy
    │
    ├── components/
    │   ├── fak-ai/                 # Core application components
    │   │   ├── app-shell.tsx       # Main app container & state manager
    │   │   ├── sidebar.tsx         # Navigation + chat history sidebar
    │   │   ├── top-bar.tsx         # Top bar with model selector + theme
    │   │   ├── chat-view.tsx       # Chat interface with streaming
    │   │   ├── chat-input.tsx      # Message input with file uploads
    │   │   ├── chat-message.tsx    # Individual message bubble (Markdown)
    │   │   ├── models-view.tsx     # Model management UI
    │   │   ├── agents-view.tsx     # Custom agent CRUD
    │   │   ├── dashboard-view.tsx  # System performance dashboard
    │   │   ├── dashboard-charts.tsx       # Chart wrapper (dynamic import)
    │   │   ├── dashboard-charts-inner.tsx # Recharts implementations
    │   │   ├── settings-view.tsx   # Settings panel
    │   │   └── model-logo.tsx      # SVG logos for AI model brands
    │   ├── layouts/                # Reusable layout components
    │   │   ├── app-shell.tsx       # Generic sidebar + header layout
    │   │   ├── auth-layout.tsx     # Auth page layout
    │   │   ├── container.tsx       # Content container with max-width
    │   │   ├── page-header.tsx     # Page title + description header
    │   │   └── section.tsx         # Section spacing wrapper
    │   ├── ui/                     # 50+ shadcn/ui components
    │   │   ├── button.tsx, card.tsx, input.tsx, dialog.tsx, ...
    │   │   └── (accordion, alert, avatar, badge, carousel, etc.)
    │   ├── theme-provider.tsx      # next-themes provider wrapper
    │   ├── theme-toggle.tsx        # Light/dark mode toggle button
    │   └── chunk-load-error-handler.tsx # Handles Next.js chunk load errors
    │
    ├── hooks/                      # Custom React hooks
    │   ├── use-ollama.ts           # Ollama status + model list polling
    │   ├── use-conversations.ts    # Conversation CRUD operations
    │   ├── use-settings.ts         # Settings read/write
    │   └── use-toast.ts            # Toast notification hook
    │
    ├── lib/                        # Shared utilities & services
    │   ├── prisma.ts               # Prisma client singleton
    │   ├── ollama.ts               # Ollama connection helper
    │   ├── pdf-generator.ts        # Client-side PDF generation
    │   ├── utils.ts                # cn() helper + formatDuration()
    │   ├── db.ts                   # Database utilities
    │   └── types.ts                # Shared TypeScript types
    │
    ├── prisma/
    │   ├── schema.prisma           # Database schema definition
    │   └── dev.db                  # SQLite database file
    │
    ├── scripts/
    │   └── safe-seed.ts            # Safe database seeder (blocks deletes)
    │
    ├── types/
    │   └── next-auth.d.ts          # NextAuth type augmentations
    │
    ├── public/
    │   ├── favicon.svg             # App favicon
    │   └── og-image.png            # Open Graph image
    │
    ├── package.json                # Dependencies & scripts
    ├── tsconfig.json               # TypeScript configuration
    ├── tailwind.config.ts          # Tailwind CSS configuration
    ├── next.config.js              # Next.js configuration
    ├── postcss.config.js           # PostCSS configuration
    ├── STYLE_GUIDE.md              # Design system documentation
    ├── test-webapp.ps1             # PowerShell test script (API endpoints)
    └── test-ollama.ps1             # PowerShell script to test Ollama directly
```

---

## 🗄 Database Schema

The app uses **SQLite** via **Prisma ORM**. Four models define the data layer:

```prisma
model Conversation {
  id        String    @id @default(cuid())
  title     String    @default("New Chat")
  agentId   String?   @map("agent_id")
  agent     Agent?    @relation(fields: [agentId], references: [id], onDelete: SetNull)
  messages  Message[]
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")

  @@index([updatedAt])
  @@map("conversations")
}

model Message {
  id             String       @id @default(cuid())
  conversationId String       @map("conversation_id")
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  role           String       // "user" | "assistant" | "system"
  content        String
  model          String?      // model used to generate this message
  images         String?      // stringified JSON array of base64 images
  createdAt      DateTime     @default(now()) @map("created_at")

  @@index([conversationId])
  @@map("messages")
}

model Agent {
  id            String         @id @default(cuid())
  name          String
  description   String         @default("")
  systemPrompt  String         @default("") @map("system_prompt")
  model         String         @default("llama3.2")
  temperature   Float          @default(0.7)
  icon          String         @default("bot")
  conversations Conversation[]
  createdAt     DateTime       @default(now()) @map("created_at")
  updatedAt     DateTime       @updatedAt @map("updated_at")

  @@map("agents")
}

model Setting {
  id    String @id @default(cuid())
  key   String @unique
  value String

  @@map("settings")
}
```

### Entity Relationship Diagram

```
┌──────────────────┐       ┌──────────────────┐
│      Agent       │       │     Setting      │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ name             │       │ key (UNIQUE)     │
│ description      │       │ value            │
│ systemPrompt     │       └──────────────────┘
│ model            │
│ temperature      │
│ icon             │
│ createdAt        │
│ updatedAt        │
└────────┬─────────┘
         │ 1:N (optional)
         ▼
┌──────────────────┐
│  Conversation    │
├──────────────────┤
│ id (PK)          │
│ title            │
│ agentId (FK?)    │───→ Agent.id (SetNull on delete)
│ createdAt        │
│ updatedAt        │
└────────┬─────────┘
         │ 1:N
         ▼
┌──────────────────┐
│    Message       │
├──────────────────┤
│ id (PK)          │
│ conversationId   │───→ Conversation.id (Cascade on delete)
│ role             │
│ content          │
│ model            │
│ images           │
│ createdAt        │
└──────────────────┘
```

---

## 📡 API Reference

### Ollama Integration

| Endpoint | Method | Description | Request Body | Response |
|----------|--------|-------------|--------------|----------|
| `/api/ollama/status` | `GET` | Check if Ollama is running | — | `{ connected: boolean, url: string }` |
| `/api/ollama/models` | `GET` | List installed models | — | `{ models: OllamaModel[] }` |
| `/api/ollama/chat` | `POST` | Stream chat completion | `{ model, messages[], temperature, conversationId }` | SSE stream: `data: { content, done, messageId? }` |
| `/api/ollama/pull` | `POST` | Download a model | `{ name: string }` | SSE stream: `data: { status, total, completed }` |
| `/api/ollama/delete` | `DELETE` | Remove a model | `{ name: string }` | `{ success: true }` |

### Conversations

| Endpoint | Method | Description | Request Body | Response |
|----------|--------|-------------|--------------|----------|
| `/api/conversations` | `GET` | List all conversations | — | `{ conversations: ConversationSummary[] }` |
| `/api/conversations` | `POST` | Create conversation | `{ title?, agentId? }` | `{ conversation }` |
| `/api/conversations/[id]` | `GET` | Get conversation with messages | — | `{ conversation: ConversationFull }` |
| `/api/conversations/[id]` | `DELETE` | Delete conversation | — | `{ success: true }` |
| `/api/conversations/[id]` | `PATCH` | Update conversation title | `{ title }` | `{ conversation }` |
| `/api/conversations/[id]/messages` | `POST` | Create a message | `{ role, content, model?, images? }` | `{ message }` |
| `/api/conversations/[id]/messages` | `PUT` | Update message images | `{ messageId, images }` | `{ message }` |

### Agents

| Endpoint | Method | Description | Request Body | Response |
|----------|--------|-------------|--------------|----------|
| `/api/agents` | `GET` | List all agents | — | `{ agents: Agent[] }` |
| `/api/agents` | `POST` | Create an agent | `{ name, description, systemPrompt, model, temperature, icon }` | `{ agent }` |
| `/api/agents/[id]` | `GET` | Get an agent | — | `{ agent }` |
| `/api/agents/[id]` | `PUT` | Update an agent | `{ name?, description?, systemPrompt?, model?, temperature?, icon? }` | `{ agent }` |
| `/api/agents/[id]` | `DELETE` | Delete an agent | — | `{ success: true }` |

### Other

| Endpoint | Method | Description | Request Body | Response |
|----------|--------|-------------|--------------|----------|
| `/api/settings` | `GET` | Get all settings | — | `{ settings: Record<string, string> }` |
| `/api/settings` | `PUT` | Update settings | `{ key: value, ... }` | `{ success: true }` |
| `/api/files/parse` | `POST` | Extract text from file | `FormData { file }` | `{ text, filename, size }` |
| `/api/generate-image` | `POST` | Generate image from prompt | `{ prompt, messageId? }` | `{ success: true, base64 }` |

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Installation |
|-------------|-------------|
| **Node.js** ≥ 18 | [nodejs.org](https://nodejs.org) |
| **Ollama** | [ollama.ai/download](https://ollama.ai/download) |
| **npm** or **yarn** | Comes with Node.js |

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Vibecoded.git
cd Vibecoded/nextjs_space
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up the Database

```bash
# Generate Prisma client
npx prisma generate

# Create/migrate the SQLite database
npx prisma db push
```

### 4. Start Ollama

```bash
# In a separate terminal
ollama serve
```

### 5. Pull Your First Model

```bash
# Pull a lightweight model to get started
ollama pull llama3.2
```

### 6. Start the Development Server

```bash
npm run dev
```

The app will be available at **[http://localhost:3000](http://localhost:3000)**.

---

## 🏃 Running the App

### Development

```bash
cd nextjs_space
npm run dev
```

### Production Build

```bash
cd nextjs_space
npm run build
npm start
```

### Environment Variables

Create a `.env` file in `nextjs_space/` (optional — the app works with defaults):

```env
# Ollama API URL (default: http://localhost:11434)
OLLAMA_URL=http://localhost:11434

# Database URL (default: uses local SQLite file)
DATABASE_URL="file:./prisma/dev.db"

# NextAuth URL (for metadata)
NEXTAUTH_URL=http://localhost:3000
```

### Available Scripts

```bash
npm run dev      # Start development server with hot reload
npm run build    # Create production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## ⚙️ Configuration

### App Settings (via UI → Settings Page)

| Setting | Default | Description |
|---------|---------|-------------|
| `theme` | `dark` | UI theme: `light`, `dark`, or `system` |
| `font_size` | `14` | Base font size in pixels |
| `default_temperature` | `0.7` | Default LLM temperature (0.0 = precise, 2.0 = creative) |
| `default_context_length` | `4096` | Default context window size |
| `ollama_url` | `http://localhost:11434` | Ollama API endpoint |

### Supported File Types (Upload)

| Format | Extension | Parsing Method |
|--------|-----------|---------------|
| PDF | `.pdf` | Server-side via `pdf-parse` |
| Plain Text | `.txt` | UTF-8 read |
| CSV | `.csv` | UTF-8 read |
| JSON | `.json` | UTF-8 read |
| Markdown | `.md` | UTF-8 read |
| Images | `.jpg`, `.png`, `.gif`, etc. | Base64 encoded for multimodal models |

---

## 🔍 How It Works

### 1. Chat Streaming

The chat uses **Server-Sent Events (SSE)** for real-time token streaming:

```typescript
// Client: ChatView sends message
const res = await fetch('/api/ollama/chat', {
  method: 'POST',
  body: JSON.stringify({
    model: 'llama3.2',
    messages: [{ role: 'user', content: 'Hello!' }],
    temperature: 0.7,
    conversationId: 'conv_abc123',
  }),
});

// Read the SSE stream
const reader = res.body.getReader();
const decoder = new TextDecoder();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  // Each line: "data: {"content":"Hello","done":false}\n\n"
  const parsed = JSON.parse(line.slice(6));
  fullContent += parsed.content;
  setStreamingContent(fullContent); // Re-render with partial text
}
```

```typescript
// Server: API route proxies to Ollama and re-streams as SSE
const ollamaRes = await fetch(`${ollamaUrl}/api/chat`, {
  method: 'POST',
  body: JSON.stringify({ model, messages, stream: true, options: { temperature } }),
});

// Transform Ollama's NDJSON stream → SSE format
const stream = new ReadableStream({
  async start(controller) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const parsed = JSON.parse(chunk);
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({
        content: parsed.message.content,
        done: parsed.done,
      })}\n\n`));
      // On done: save message to DB, auto-title conversation
    }
  },
});
```

### 2. Custom Agents

Agents inject a `system` message at the start of every conversation:

```typescript
// When creating a conversation with an agent:
const agent = await prisma.agent.findUnique({ where: { id: agentId } });
if (agent?.systemPrompt) {
  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: 'system',
      content: agent.systemPrompt,  // e.g. "You are a Python expert..."
    },
  });
}
```

### 3. File Upload → Context Injection

Files are parsed server-side and their text is injected into the user prompt:

```typescript
// Client builds the context-enriched prompt:
const fileContext = fileAttachments
  .map((a) => `[File Context: ${a.name}]\n${a.text}`)
  .join('\n\n');

const promptContent = `[File Contexts]\n${fileContext}\n\nUser Question: ${userMessage}`;
```

### 4. Image Generation Pipeline

```
User prompt → Stable Diffusion Prompt Model (Ollama)
    → Enhanced prompt text
        → POST /api/generate-image
            → Pollinations AI API
                → base64 image → displayed in chat
```

### 5. PDF Report Generation

```typescript
// Client-side: render markdown → capture as canvas → generate PDF
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff' });
const pdf = new jsPDF('p', 'mm', 'a4');
pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfWidth, imgHeight);
pdf.save('report.pdf');
```

---

## 🧩 UI Components

### Core Application Components

| Component | File | Description |
|-----------|------|-------------|
| `AppShell` | `components/fak-ai/app-shell.tsx` | Root layout — manages routing between views, sidebar state, model selection, and orchestrates all hooks |
| `Sidebar` | `components/fak-ai/sidebar.tsx` | Collapsible sidebar with navigation, chat history search, new chat button, and Ollama connection status |
| `TopBar` | `components/fak-ai/top-bar.tsx` | Top navigation bar with model selector dropdown and theme toggle |
| `ChatView` | `components/fak-ai/chat-view.tsx` | Main chat interface — handles message streaming, conversation loading, suggestion cards, and empty state |
| `ChatInput` | `components/fak-ai/chat-input.tsx` | Message input with file upload, model selector, temperature control, and attachment previews |
| `ChatMessage` | `components/fak-ai/chat-message.tsx` | Individual message bubble — renders Markdown, code blocks, images, copy/regenerate actions |
| `ModelsView` | `components/fak-ai/models-view.tsx` | Model management — pull new models, view installed models, delete models, popular models list |
| `AgentsView` | `components/fak-ai/agents-view.tsx` | Agent CRUD — create/edit/delete custom agents with system prompts, icons, and model selection |
| `DashboardView` | `components/fak-ai/dashboard-view.tsx` | Real-time system dashboard with animated counters, progress bars, area charts, and bar charts |
| `SettingsView` | `components/fak-ai/settings-view.tsx` | Settings panel — theme, font size, default temperature, context length, Ollama URL |
| `ModelLogo` | `components/fak-ai/model-logo.tsx` | SVG brand logos for Meta/Llama, Google/Gemma, DeepSeek, Qwen, Microsoft/Phi, Mistral, and more |

### shadcn/ui Component Library (50+ components)

The project includes a comprehensive set of **shadcn/ui** components in `components/ui/`:

<details>
<summary><strong>Click to see all 50 UI components</strong></summary>

**Core:** Button, Badge, Card, Separator, Skeleton, Progress, Avatar, AspectRatio

**Forms:** Input, Textarea, Label, Select, Checkbox, RadioGroup, Switch, Slider, Calendar, DateRangePicker, InputOTP, Form

**Navigation:** Tabs, Accordion, NavigationMenu, Breadcrumb, Pagination, Menubar, ScrollArea, Resizable, Carousel

**Overlays:** Dialog, AlertDialog, Sheet, Drawer, Popover, Tooltip, HoverCard, ContextMenu, DropdownMenu, Command

**Feedback:** Alert, Toast, Toaster, Sonner

**Animation:** FadeIn, ScaleIn, SlideIn, Stagger, HoverLift, PressScale, SkeletonPulse

**Misc:** Toggle, ToggleGroup, Collapsible, Table, TaskCard

</details>

---

## 🪝 Custom Hooks

### `useOllamaStatus()`
Polls Ollama connectivity every 15 seconds.

```typescript
const { connected, loading, refresh } = useOllamaStatus();
// connected: boolean — whether Ollama is reachable
```

### `useOllamaModels()`
Fetches installed Ollama models and injects built-in pseudo-models.

```typescript
const { models, loading, error, refresh } = useOllamaModels();
// models: OllamaModel[] — includes 'fak-ai/pdf-generator' pseudo-model
```

### `useConversations()`
Full CRUD for conversations with auto-refresh.

```typescript
const { conversations, loading, refresh, createConversation, deleteConversation } = useConversations();
// createConversation(agentId?) → creates a new conversation (with optional agent)
// deleteConversation(id) → deletes a conversation and all its messages
```

### `useSettings()`
Read and persist application settings.

```typescript
const { settings, loading, updateSettings, refresh } = useSettings();
// settings: Record<string, string>
// updateSettings({ key: value }) → saves to DB via API
```

---

## 🎨 Design System

### Color Variables (CSS Custom Properties)

The app uses HSL-based CSS custom properties for seamless light/dark theme switching:

```css
/* Dark theme (default) */
--background: 0 0% 4%;         /* Near-black background */
--foreground: 0 0% 95%;         /* Near-white text */
--card: 0 0% 6.5%;              /* Slightly lighter cards */
--primary: 217 91% 60%;         /* Vibrant blue accent */
--secondary: 0 0% 12%;          /* Subtle surfaces */
--muted-foreground: 0 0% 55%;   /* Subdued text */
--border: 0 0% 14%;             /* Subtle borders */
```

### Glassmorphism Effects

```css
.glass-effect {
  background: hsl(var(--background) / 0.8);
  backdrop-filter: blur(20px);
}

.glass-effect-strong {
  background: hsl(var(--background) / 0.6);
  backdrop-filter: blur(24px);
}
```

### Animation Tokens

| Duration | Value | Usage |
|----------|-------|-------|
| `--duration-fast` | 150ms | Hover states, toggles |
| `--duration-normal` | 250ms | Page transitions |
| `--duration-slow` | 350ms | Complex animations |

---

## 🧪 Scripts & Testing

### Test Ollama Connection

```powershell
# Test direct Ollama connectivity
.\test-ollama.ps1

# Sample output:
# STATUS: OK
# {"models":[{"name":"llama3.2","model":"llama3.2",...}]}
```

### Test Web App API

```powershell
# Test the Next.js API endpoints
.\test-webapp.ps1

# Tests /api/ollama/status and /api/ollama/models
```

### Database Management

```bash
# View database in Prisma Studio (GUI)
npx prisma studio

# Reset database (delete all data)
npx prisma db push --force-reset

# Generate Prisma client after schema changes
npx prisma generate
```

### Quick API Testing (cURL)

```bash
# Check Ollama status
curl http://localhost:3000/api/ollama/status

# List models
curl http://localhost:3000/api/ollama/models

# Create a conversation
curl -X POST http://localhost:3000/api/conversations \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Chat"}'

# Send a chat message (streaming)
curl -N http://localhost:3000/api/ollama/chat \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.2",
    "messages": [{"role": "user", "content": "Hello!"}],
    "temperature": 0.7
  }'

# Create an agent
curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Python Expert",
    "description": "Helps with Python code",
    "systemPrompt": "You are a Python expert. Always provide clean, well-documented code.",
    "model": "llama3.2",
    "temperature": 0.3,
    "icon": "code"
  }'

# Upload a file for parsing
curl -X POST http://localhost:3000/api/files/parse \
  -F "file=@document.pdf"
```

---

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Code Style

- Follow the [STYLE_GUIDE.md](nextjs_space/STYLE_GUIDE.md) for design tokens, spacing, and component conventions
- Use CSS custom properties — never hardcode colors
- All components should support both light and dark themes
- Use `cn()` utility from `@/lib/utils` for conditional classnames
- Prefer `font-display` for headings, `font-sans` for body, `font-mono` for code

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  <strong>Built with ⚡ by FAK AI</strong><br/>
  <em>Your data. Your models. Your machine.</em>
</p>
