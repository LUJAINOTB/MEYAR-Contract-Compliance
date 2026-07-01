import json
import os

import chromadb
from sentence_transformers import SentenceTransformer

KNOWLEDGE_BASE_PATH = os.path.join(
    os.path.dirname(__file__), "knowledge_base", "GTPL_v04_EN_only.jsonl"
)
CHROMA_PATH = os.path.join(os.path.dirname(__file__), "chroma_db")
COLLECTION_NAME = "gtpl_v04"
EMBED_MODEL = "all-MiniLM-L6-v2"


class RAGService:
    def __init__(self):
        self.model = SentenceTransformer(EMBED_MODEL)
        self.client = chromadb.PersistentClient(path=CHROMA_PATH)
        self.collection = None

    def build_index(self):
        self.collection = self.client.get_or_create_collection(COLLECTION_NAME)

        if self.collection.count() > 0:
            print(f"[RAG] ChromaDB already has {self.collection.count()} entries. Reusing.")
            return

        print("[RAG] Building ChromaDB index from GTPL knowledge base…")

        if not os.path.exists(KNOWLEDGE_BASE_PATH):
            raise FileNotFoundError(f"Knowledge base not found: {KNOWLEDGE_BASE_PATH}")

        entries = []
        with open(KNOWLEDGE_BASE_PATH, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line:
                    entries.append(json.loads(line))

        ids, documents, metadatas = [], [], []
        seen_ids: set[str] = set()

        for entry in entries:
            entry_id = entry.get("id", "")
            if not entry_id or entry_id in seen_ids:
                continue
            seen_ids.add(entry_id)

            parts = []

            # Use the assistant's answer from messages as primary content
            for msg in entry.get("messages", []):
                if msg["role"] == "assistant":
                    parts.append(msg["content"])
                    break

            reg = entry.get("regulation_text_en", "").strip()
            impl = entry.get("implementing_text_en", "").strip()
            if reg:
                parts.append(reg)
            if impl:
                parts.append(impl)

            doc_text = "\n\n".join(parts).strip()
            if not doc_text:
                continue

            ids.append(entry_id)
            documents.append(doc_text[:2000])  # cap per-doc size
            metadatas.append(
                {
                    "article_number": str(entry.get("article_number") or ""),
                    "implementing_article_number": str(
                        entry.get("implementing_article_number") or ""
                    ),
                    "section": entry.get("section") or "",
                    "pair_type": entry.get("pair_type") or "",
                    "chapter": entry.get("chapter") or "",
                }
            )

        # Batch-embed and insert
        batch = 64
        for i in range(0, len(ids), batch):
            b_ids = ids[i : i + batch]
            b_docs = documents[i : i + batch]
            b_meta = metadatas[i : i + batch]
            b_emb = self.model.encode(b_docs, show_progress_bar=False).tolist()
            self.collection.add(
                ids=b_ids,
                documents=b_docs,
                embeddings=b_emb,
                metadatas=b_meta,
            )

        print(f"[RAG] Indexed {len(ids)} GTPL entries into ChromaDB.")

    def retrieve(self, query: str, n_results: int = 6) -> list[dict]:
        if self.collection is None:
            raise RuntimeError("ChromaDB collection not initialized. Call build_index() first.")

        q_emb = self.model.encode([query], show_progress_bar=False).tolist()[0]
        results = self.collection.query(
            query_embeddings=[q_emb],
            n_results=min(n_results, self.collection.count()),
            include=["documents", "metadatas"],
        )

        refs = []
        for doc, meta in zip(results["documents"][0], results["metadatas"][0]):
            art = meta.get("article_number", "")
            sec = meta.get("section", "")
            refs.append(
                {
                    "text": doc,
                    "article_number": art,
                    "section": sec,
                    "label": f"GTPL Article {art}" + (f" — {sec}" if sec else ""),
                }
            )
        return refs
