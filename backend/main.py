import os

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from claude_service import analyze_contract
from pdf_parser import extract_text
from rag_service import RAGService

app = FastAPI(title="MEYAR Contract Compliance API", version="1.0.0")

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

rag = RAGService()


@app.on_event("startup")
def startup():
    try:
        rag.build_index()
    except Exception as exc:
        print(f"[WARN] RAG index build failed: {exc}")


@app.get("/health")
def health():
    return {"status": "ok", "rag_ready": rag.collection is not None}


@app.post("/analyze-contract")
def analyze(file: UploadFile = File(...)):
    # Validate file type
    is_pdf = (
        file.filename.lower().endswith(".pdf")
        or file.content_type == "application/pdf"
    )
    if not is_pdf:
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    if rag.collection is None:
        raise HTTPException(
            status_code=500,
            detail="RAG index is not available. Ensure the knowledge base file exists and the server started correctly.",
        )

    # Read bytes synchronously via SpooledTemporaryFile
    content = file.file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    # Extract text
    try:
        text = extract_text(content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    if len(text.strip()) < 50:
        raise HTTPException(
            status_code=400,
            detail=(
                "Could not extract readable text from this PDF. "
                "It may be a scanned image without OCR, or the file may be corrupted."
            ),
        )

    # Run analysis
    try:
        result = analyze_contract(file.filename, text, rag)
    except Exception as exc:
        print(f"[ERROR] analyze_contract failed: {exc}")
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {exc}",
        )

    return result
