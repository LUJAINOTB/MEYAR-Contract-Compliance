# MEYAR — Saudi Contract Compliance Agent

Upload a PDF contract. MEYAR extracts every clause, matches it against the Saudi Government Tenders and Procurement Law (GTPL) using RAG, and returns a structured compliance report with scores, risks, recommendations, and a ready-to-send negotiation letter.

---

## Project structure

```
MEYAR-2/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── pdf_parser.py        # PyMuPDF text extraction
│   ├── rag_service.py       # ChromaDB + sentence-transformers
│   ├── claude_service.py    # OpenAI API analysis
│   ├── schemas.py           # Pydantic response models
│   ├── requirements.txt
│   ├── .env.example
│   ├── knowledge_base/
│   │   └── GTPL_v04_EN_only.jsonl
│   └── chroma_db/           # Auto-created on first run
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── lib/api.js        # API helper with mock fallback
    │   └── sections/
    └── package.json
```

---

## Backend setup

### 1. Create and activate a virtual environment

**macOS / Linux**
```bash
cd backend
python -m venv venv
source venv/bin/activate
```

**Windows**
```cmd
cd backend
python -m venv venv
venv\Scripts\activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

> First run downloads the `all-MiniLM-L6-v2` sentence-transformer model (~80 MB) and builds the ChromaDB index from the GTPL knowledge base. This takes 1–3 minutes once; subsequent starts are instant.

### 3. Configure environment

Copy `.env.example` to `.env` and fill in your OpenAI API key:

```bash
cp .env.example .env
```

`.env`:
```
OPENAI_API_KEY=your_openai_api_key_here
CORS_ORIGINS=http://localhost:5173
```

### 4. Start the backend

```bash
uvicorn main:app --reload --port 8000
```

Health check: [http://localhost:8000/health](http://localhost:8000/health)

---

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## How it works

1. You upload a PDF contract in the browser.
2. The frontend POSTs it to `POST /analyze-contract`.
3. The backend:
   - Extracts text with PyMuPDF (up to 50 pages).
   - Retrieves the top 10 most relevant GTPL articles from ChromaDB using semantic search.
   - Sends the contract text + retrieved GTPL context to the OpenAI model in a single prompt.
   - The AI model identifies 8–20 clauses, classifies each as compliant / medium / high, and generates recommendations, impact analysis, and a negotiation letter — citing only retrieved GTPL articles.
4. The frontend renders the full report in the existing UI (score ring, clause table, negotiation draft, impact cards).

If the backend is offline, the frontend automatically falls back to built-in mock data so the demo always works.

---

## API

### `POST /analyze-contract`

| Field | Value |
|-------|-------|
| Content-Type | `multipart/form-data` |
| Field name | `file` |
| Accepted type | PDF only |

**Response** — JSON matching the frontend `analysis` shape:
```json
{
  "fileName": "contract.pdf",
  "clausesReviewed": 14,
  "score": 72,
  "counts": { "compliant": 8, "medium": 4, "high": 2 },
  "distribution": [...],
  "topRisks": [...],
  "clauses": [...],
  "impact": [...],
  "negotiation": "..."
}
```

---

## Troubleshooting

**ChromaDB index seems corrupt or empty** — delete `backend/chroma_db/` and restart the server. The index rebuilds automatically.

**`sentence_transformers` installation fails** — make sure you have a C++ build toolchain. On Windows install [Visual C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/).

**OpenAI API returns an error** — verify `OPENAI_API_KEY` is set correctly in `.env`.

---

## Legal disclaimer

MEYAR is a compliance **screening** tool, not legal advice. All findings are sourced exclusively from the provided GTPL knowledge base. Consult a qualified Saudi legal professional before acting on any output.
# MEYAR-Contract-Compliance
