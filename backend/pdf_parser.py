import fitz  # PyMuPDF


def extract_text(pdf_bytes: bytes, max_pages: int = 50) -> str:
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    except Exception as e:
        raise ValueError(f"Failed to open PDF: {e}")

    pages = []
    for i, page in enumerate(doc):
        if i >= max_pages:
            break
        text = page.get_text()
        if text.strip():
            pages.append(text.strip())

    doc.close()
    return "\n\n".join(pages)
