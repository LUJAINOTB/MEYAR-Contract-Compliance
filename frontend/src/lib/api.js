const API_BASE = "http://localhost:8000";
const TIMEOUT_MS = 180_000; // 3 minutes — Claude can take a while on large PDFs

/**
 * Upload a PDF File and return the compliance analysis report.
 * Falls back to mock data if the backend is unreachable (network error).
 * Throws a user-readable Error for all other failures.
 */
export async function analyzeContract(file) {
  const formData = new FormData();
  formData.append("file", file);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}/analyze-contract`, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      let detail = `Server error ${response.status}`;
      try {
        const body = await response.json();
        if (body.detail) detail = body.detail;
      } catch {}
      throw new Error(detail);
    }

    return await response.json();
  } catch (err) {
    clearTimeout(timer);

    if (err.name === "AbortError") {
      throw new Error("Analysis timed out. Please try again.");
    }

    if (err instanceof TypeError && err.message === "Failed to fetch") {
      throw new Error("Backend is not running. Start the FastAPI server first.");
    }
    // Real server-side error — surface it to the UI
    throw err;
  }
}
