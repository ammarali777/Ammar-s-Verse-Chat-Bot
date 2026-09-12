# 🔥 Ammar's Verse — Your AI Universe

> A next-generation AI assistant with Voice, Memory, RAG, and Multi-Chat support. Built with Next.js 14, TypeScript, and Zustand state management.

![Status](https://img.shields.io/badge/Status-Active-00d4ff?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge)

---

## ✨ Features

| Feature | Status | Details |
|---------|--------|---------|
| 💬 **Multi-Chat** | ✅ Complete | Create, rename, delete conversations with persistent history |
| 🎤 **Voice System** | ✅ Complete | Browser-native Speech Recognition + Text-to-Speech |
| 🧠 **Memory System** | ✅ Complete | Auto-extracts facts from conversations using LLM |
| 📚 **RAG System** | ✅ Complete | Upload PDFs, DOCX, TXT, markdown, code, JSON - vector search with embeddings |
| 🌊 **Streaming Chat** | ✅ Complete | Real-time token-by-token OpenRouter responses |
| 🎨 **Modern UI** | ✅ Complete | Radix UI components + Tailwind CSS + Framer Motion animations |
| ⚙️ **Settings** | ✅ Complete | Model selection, temperature, voice toggles, memory management |
| 📊 **Zustand State** | ✅ Complete | Global state management with localStorage persistence |
| 🔐 **Rate Limiting** | ✅ Complete | 30 requests/minute per IP on chat endpoint |
| 📱 **Responsive Design** | ✅ Complete | Mobile-first, works on all screen sizes |

---

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd ammars-verse

# Install dependencies
npm install
```

### Environment Setup

```bash
# Create environment file
cp .env.example .env.local
```

Edit `.env.local`:
```env
# OpenRouter API Key (required for real AI responses)
OPENROUTER_API_KEY=sk-or-v1-your-key-here

# Optional: HuggingFace for better embeddings
HUGGINGFACE_API_KEY=hf_your-key-here

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Run the App

```bash
npm ruAPI Keys & Setup

### OpenRouter (Required for AI)

Get free API access:
1. Sign up at [openrouter.ai](https://openrouter.ai)
2. Navigate to **Keys** and create a new key
3. Copy to `.env.local` as `OPENROUTER_API_KEY`

**Free LLM models available:**
- `openai/gpt-3.5-turbo` (Most capable free)
- `mistralai/mistral-7b-instruct:free`
- `meta-llama/llama-3.1-8b-instruct:free`
- `google/gemma-2-9b-it:free`
- `microsoft/phi-3-mini-128k-instruct:free`

### HuggingFace (Optional - Embeddings)

For better RAG embeddings:
1. Go to [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Create a read-only token
3. Add to `.env.local` as `HUGGINGFACE_API_KEY`

Falls back to local embeddings if not provided.
- `microsoft/phi-3-mini-128k-instruct:free`
- `qwen/qwen-2-7b-instruct:free`

### HuggingFace (Optional — better RAG embeddings)
1. Go to [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Create a token (read-only is fine)
3. Paste into `.env.local` as `HUGGINGFACE_API_KEY`

> Without this key, RAG uses local TF-IDF embeddings (still works well!)
Features

### Browser Support
- ✅ Chrome/Chromium
- ✅ Edge
- ⚠️ Firefox (partial)
- ❌ Safari (not supported)

### Usage

1. **Voice Input**: Click microphone button in chat input
2. **Auto-Send**: Automatically sends after speech ends
3. **Voice Output**: Toggle "Auto-play voice" in Settings to hear responses

### Technical Stack
```
Input:  Web Speech API (SpeechRecognition)
Output: Web Speech Synthesis API (speechSynthesis)
```
- **100% browser-native** — no external voice service
- Markdown stripped before synthesis for natural speech
- Language detectiRetrieval Augmented Generation)

### Supported Formats
- 📄 **PDF** - Full text extraction via `pdf-parse`
- 📝 **DOCX** - Word documents via `mammoth`
- 📋 **Text** - TXT, Markdown, Code files, JSON, HTML, CSV

### Workflow

1. Upload file in **Documents** panel
2. Text extraction → document chunking → embedding generation
3. Status shows: `processing` → `ready` (green checkmark)
4. Enable **RAG** toggle in Settings
5. Question results include source citations

### Processing Details

```
Upload → Extract Text → Chunk (400 tokens, 40 overlap)
  → Get Embedding → Vector Store Search → Top 4 results
  → Inject into prompt → Citations in response
```

**Configuration** (in `app/api/rag/route.ts`):
- Chunk size: 400 tokens
- Overlap: 40 tokens
- Max chunks per file: 100
- Max search results: 4

### Storage
- **Development**: In-memory (resets on server restart)
- **Production**: Configure Supabase `pgvector` for persistence

### Embedding Models
- **With HF key**: Uses sentence transformers
- **Fallback**: Local TF-IDF (no API needed)

### Limits:
- Max file size: 10MB
- Max chunks & Context System

Auto-extracts facts from conversations to personalize responses.

### What Gets Remembered
- Name, profession, location
- Technical preferences and stack
- Communication style
- Projects and goals
- Context from previous conversations

### How It Works

```
User → AI Response → Memory Extraction (LLM analyzes last 10 messages)
  → Extracts key facts → Stored in localStorage
  → Injected into system prompt for future chats
```

### Privacy & Control

- **Storage**: All data in browser localStorage only
- **Scope**: Only seen in your own conversations
- **ConProject Structure

```
app/
├── api/
│   ├── chat/route.ts              # POST: Streaming LLM responses
│   ├── memory/route.ts            # POST: Extract facts from conversation
│   ├── rag/route.ts               # POST: Upload & chunk documents
│   └── test-models/route.ts       # GET: List available models
├── layout.tsx                      # Root layout + metadata
├── page.tsx                        # Main app entry point
└── globals.css                     # Global styles + animations

components/
├── chat/
│   ├── ChatWindow.tsx             # Main chat area + welcome screen
│   ├── ChatInput.tsx              # Input with voice + streaming
│   └── MessageBubble.tsx          # Message rendering + markdown
└── layout/
    ├── Sidebar.tsx                # Navigation + chat list
    ├── SettingsPanel.tsx          # Model, voice, memory settings
    └── DocumentsPanel.tsx         # Document upload & management

hooks/
├── useChat.ts                     # Chat streaming + message handling
├── useVoice.ts                    # Speech recognition + synthesis
└── useRAG.ts                      # Document processing

lib/
├── ai.ts                          # OpenRouter API client
├── rag.ts                         # Vector store + embeddings
└── utils.ts                       # Helpers + system prompts

store/
└── index.ts                       # Zustand (global state + persistence)

types/
└── index.ts                       # TypeScript interfaces
```

### Tech Stack
- **Framework**: Next.js 14 (App Router, Server Components)
- **Language**: TypeScript 5
- **State**: Zustand (localStorage persisted)
- **UI**: Radix UI + Tailwind CSS
- **Animations**: Framer Motion
- **AI**: OpenRouter API integration
- **Embeddings**: HuggingFace or local TF-IDF
- **Document Processing**: pdf-parse, mammoth
- *🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Create project at** [vercel.com/new](https://vercel.com/new)
   - Select this repository
   - Framework preset: Next.js
   - Root directory: ./

3. **Set Environment Variables**
   ```
   OPENROUTER_API_KEY = sk-or-v1-...
   HUGGINGFACE_API_KEY = hf_... (optional)
   NEXT_PUBLIC_APP_URL = https://your-app.vercel.app
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait ~2 minutes
🔧 Advanced Configuration

### Local LLM with Ollama

For offline AI, run Ollama locally:

```bash
# Install: https://ollama.ai

# Start Ollama
ollama serve

# Pull models
ollama pull llama2
ollama pull mistral
```

Then modify `lib/ai.ts`:
```typescript
const OPENROUTER_BASE = 'http://localhost:11434/v1';
// Remove Authorization header for local models
```

### Supabase Integration

For persistent storage (chats, memory, documents):

Update `store/index.ts` to sync with Supabase instead of localStorage:
- Setup Supabase project
- Create `chats`, `messages`, `memories` tables
- Use Supabase client in store middleware

## 🌐 Deploy to Vercel

``# Supabase Schema (Optional Persistence)

For production, sync data to Supabase instead of localStorage:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

-- Chats
CREATE TABLE chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Messages
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID REFERENCES chats(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp BIGINT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Memory facts
CREATE TABLE memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users,
  key TEXT,
  value TEXT,
  category TEXT DEFAULT 'fact',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RAG document chunks
CREATE TABLE document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users,
  document_id UUID,
  document_name TEXT,
  chunk TEXT,
  embedding vector(384),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Vector similarity search
CREATE OR REPLACE FUNCTION match_chunks(
  query_embedding vector(384),
  match_count INT DEFAULT 4
)
RETURNS TABLE (id UUID, document_name TEXT, chunk TEXT, similarity FLOAT)
LANGUAGE sql STABLE AS $$
  SELECT id, document_name, chunk, 
    1 - (embedding <=> query_embedding) AS similarity
  FROM document_chunks
  ORDER BY embedding <=> query_embedding
  LIMITtable messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references chats(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz default now()
);

-- Memory table
create table memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  key text not null,
  value text not null,
  category text default 'fact',
  created_at timestamptz default now()
);

-- Document vectors table
create table document_chunks (
  id uuid primary key default gen_random_uuid(),
  Shortcut | Action |
|----------|--------|
| `Enter` | Send message |
| `Shift + Enter` | New line in input |
| `Escape` | Close settings/docs panez default now()
);

-- Vector search function
create or replace function match_chunks(
  query_embedd & Rate Limiting

### Rate Limiting
- **Chat endpoint**: 30 requests/minute per IP
- Prevents abuse and runaway costs
- Check `app/api/chat/route.ts` for implementation

### Data Protection
- API keys: **Server-side only** (never exposed to client in responses)
- Input validation on all endpoints
- File processing: 10MB max, 100 chunks max per document
- Memory: Stored locally, not transmitted to servers
- CORS protection via Vercel deployment

### Privacy
- Voice data: Processed only in browser
- Documents: Processed server-side, not stored permanently (unless Supabase configured)
- No telemetry or trackingk, 1 - (embedding <=> query_embedding) as similarity
  from document_chunks
  where (filter_doc_ids is null or document_id = any(filter_doc_ids))
  order by embedding <=> query_embedding
  limit match_count;
$$;
```

---Feature Checklist

### Core Chat
- [x] Send/receive messages
- [x] Real-time streaming responses
- [x] Multiple chats + switching
- [x] Chat history persistence
- [x] Demo mode (no API key needed)

### Voice
- [x] Speech-to-text input
- [x] Text-to-speech output
- [x] Browser compatibility detection
- [x] Auto-send after speaking
- [x] Voice toggle in settings

### Memory
- [x] Auto-extract facts from conversations
- [x] Memory injection into prompts
- [x] memory persistence on refresh
- [x] Clear memory button
- [x] Category organization

### Documents (RAG)
- [x] PDF, DOCX, TXT upload
- [x] Document chunking + embedding
- [x] Semantic search on queries
- [x] Source citations in responses
- [x] Document deletion

### Settings
- [📦 Dependencies

Key packages used:

```json
{
  "next": "^14.2.35",
  "react": "^18.3.1",
  "typescript": "latest",
  "zustand": "^4.5.4",
  "framer-motion": "^11.3.8",
  "@radix-ui/*": "latest",
  "tailwindcss": "latest",
  "ai": "^6.0.158",
  "openai": "^4.53.0",
  "pdf-parse": "^1.1.1",
  "mammoth": "^1.8.0",
  "@supabase/supabase-js": "^2.44.4"
}
```

See `package.json` for full dependency tree.

---

## 🤝 Contributing

Fork and submit PRs! This is an open project—build on it.

---

## 📄 License

MIT License — Use freely, build anything.

---

**Questions?** Check the code comments or open an issue!

*Built with Next.js, TypeScript, and ❤️

- API keys stored server-side only (never exposed to client)
- Input sanitization on all endpoints
- Rate limiting: 30 requests/minute per IP
- File size limits: 10MB max
- Chunk limits: 100 per document

---

## 🧪 Testing Checklist

- [x] Voice input works in Chrome/Edge
- [x] Voice auto-play toggles correctly
- [x] Memory extracts after conversations
- [x] Memory persists on page refresh
- [x] PDF upload and chunking
- [x] RAG returns relevant chunks
- [x] Streaming responses work
- [x] Demo mode without API keys
- [x] Mobile layout responsive
- [x] Chat export downloads JSON
- [x] Settings persist on refresh

---

## 🤝 Contributing

PRs welcome! This is a personal AI platform — make it yours.

---

## 📜 License

MIT — Use freely, build something amazing.

---

*Built with ❤️ — Ammar's Verse*
