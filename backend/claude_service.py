import json
import os
import re

from openai import OpenAI

from rag_service import RAGService

_client = None


def get_client() -> OpenAI:
    global _client
    if _client is None:
        _client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    return _client


SYSTEM_PROMPT = """You are MEYAR, a Saudi contract compliance screening assistant.

You analyze contracts against the Saudi Government Tenders and Procurement Law (GTPL).

CLASSIFICATION RULES — follow these exactly:

HIGH RISK:
- Use ONLY when a retrieved GTPL article in the context clearly and directly supports the finding.
- The contract must explicitly conflict with or violate a specific retrieved GTPL rule.
- You MUST cite the exact article from the retrieved context.
- If you cannot point to a specific article in the context → do NOT use HIGH.

MEDIUM RISK:
- Use when the clause itself is incomplete, ambiguous, or missing important details.
- Examples: vague wording, missing deadlines, unclear responsibilities, no acceptance criteria when the contract structure implies one is needed.
- MEDIUM is about clause quality, NOT about retrieval failure.
- Do NOT use MEDIUM simply because no GTPL article was retrieved.

COMPLIANT:
- Use when the clause is reasonably complete and clearly written.
- Use when no GTPL violation can be supported by the retrieved context.
- LACK OF RETRIEVAL IS NOT EVIDENCE OF NON-COMPLIANCE.
- A well-written clause with no retrieved GTPL violation MUST be COMPLIANT.
- Clauses with clear scope, deliverables, payment schedules, acceptance criteria,
  confidentiality obligations, equal treatment, termination safeguards, or qualification
  requirements should be COMPLIANT unless a specific retrieved article says otherwise.

CRITICAL: Missing retrieval alone must never create a risk finding.
Evaluate the clause content first, then check if any retrieved article contradicts it."""

NO_REF = "No sufficient GTPL reference found in the provided knowledge base."

TARGETED_QUERIES = [
    "scope of work technical specifications deliverables",
    "tender documents procurement bid requirements",
    "payment terms financial obligations invoicing",
    "acceptance criteria quality standards inspection",
    "contract performance obligations penalties delay",
]


def _has_no_ref(ref: str) -> bool:
    lower = ref.lower().strip()
    return (
        "no sufficient" in lower
        or "not found" in lower
        or "knowledge base" in lower
        or lower == ""
    )


def _format_refs(refs: list[dict]) -> str:
    parts = []
    for r in refs:
        label = r.get("label", "GTPL")
        text = r.get("text", "")[:700]
        parts.append(f"[{label}]\n{text}")
    return "\n\n---\n\n".join(parts)


def _default_impact() -> list[dict]:
    return [
        {"kind": "legal", "icon": "scales", "title": "Legal",
         "points": ["Legal review recommended before signing this agreement."]},
        {"kind": "financial", "icon": "money", "title": "Financial",
         "points": ["Potential financial exposure identified; quantification requires legal counsel."]},
        {"kind": "operational", "icon": "gear", "title": "Operational",
         "points": ["Operational continuity may be affected by non-compliant clauses."]},
    ]


def _default_negotiation(high: list, medium: list) -> str:
    issues = "\n".join(
        f"- {c.get('title', 'Unnamed clause')}" for c in (high + medium)[:5]
    )
    return (
        "Dear Counterparty,\n\n"
        "Following a compliance screening of the draft agreement against the Saudi Government "
        "Tenders and Procurement Law (GTPL), we would like to propose the following adjustments "
        "before execution:\n\n"
        f"{issues}\n\n"
        "We kindly request your review of the above points and welcome a call this week to align "
        "on mutually acceptable language consistent with applicable Saudi regulations.\n\n"
        "Kind regards,\n[Your Name]"
    )


def _enforce_high_risk_rule(clause_results: list[dict]) -> list[dict]:
    """
    Hard rule: HIGH requires a real retrieved GTPL reference.
    If the model said HIGH but has no ref, downgrade to MEDIUM and note why.
    Does NOT touch COMPLIANT or MEDIUM classifications.
    """
    for clause in clause_results:
        if clause.get("level") != "high":
            continue
        if not _has_no_ref(clause.get("ref", "")):
            continue

        clause["level"] = "medium"
        clause["ref"] = NO_REF

        note = (
            "No specific GTPL article was retrieved to support a High Risk classification. "
            "Downgraded to Medium Risk — human or legal review is recommended."
        )
        issue = clause.get("issue", "").strip()
        clause["issue"] = f"{issue} {note}".strip() if issue else note

        rec = clause.get("recommendation")
        if isinstance(rec, dict):
            why = rec.get("why", "").strip()
            rec["why"] = f"{why} {note}".strip() if why else note

    return clause_results


def analyze_contract(filename: str, contract_text: str, rag: RAGService) -> dict:
    text = contract_text[:14000]

    # Multi-query retrieval: broad match + targeted topic queries
    seen_labels: set[str] = set()
    merged_refs: list[dict] = []

    def _add(new_refs: list[dict]) -> None:
        for r in new_refs:
            label = r.get("label", "")
            if label and label not in seen_labels:
                seen_labels.add(label)
                merged_refs.append(r)

    _add(rag.retrieve(text[:2000], n_results=8))
    for q in TARGETED_QUERIES:
        _add(rag.retrieve(q, n_results=3))

    context = _format_refs(merged_refs[:20])

    prompt = f"""Analyze the contract below for compliance with Saudi Government Tenders and Procurement Law (GTPL).

=== RETRIEVED GTPL CONTEXT ===
{context}

=== CONTRACT TEXT ===
{text}

For each clause, follow this exact decision tree:

STEP 1 — Read the clause and evaluate its content quality:
  • Is it clearly written?
  • Does it define scope, parties, obligations, deadlines, or criteria where relevant?
  • Is the language complete and unambiguous?

STEP 2 — Check the retrieved GTPL context:
  • Does any retrieved article directly and clearly conflict with this clause?

STEP 3 — Classify:
  • Retrieved GTPL article clearly violated → HIGH (cite the exact article)
  • Clause is incomplete / ambiguous / missing critical details → MEDIUM
  • Clause is reasonably complete AND no GTPL article contradicts it → COMPLIANT
  • No GTPL article retrieved + clause is reasonably complete → COMPLIANT (not MEDIUM)

Identify 8–20 clauses. Return ONLY this JSON (no markdown):

{{
  "clauses": [
    {{
      "title": "Short title",
      "ref": "GTPL Article N — Section, or '{NO_REF}'",
      "level": "compliant",
      "issue": "",
      "recommendation": null
    }},
    {{
      "title": "Short title",
      "ref": "GTPL Article N — Section (must exist in retrieved context above)",
      "level": "high",
      "issue": "Specific violation citing the GTPL article",
      "recommendation": {{
        "clause": "§X.X",
        "original": "Problematic text (max 200 chars)",
        "recommended": "Rewrite aligned with the cited GTPL article",
        "why": "Why this rewrite improves compliance citing the article"
      }}
    }},
    {{
      "title": "Short title",
      "ref": "{NO_REF}",
      "level": "medium",
      "issue": "Clause is incomplete or ambiguous — [describe what is missing or unclear]",
      "recommendation": {{
        "clause": "§X.X",
        "original": "Vague or incomplete text (max 200 chars)",
        "recommended": "Clearer, more complete rewrite",
        "why": "Why adding this detail improves contractual clarity"
      }}
    }}
  ],
  "impact": [
    {{"kind": "legal",       "icon": "scales", "title": "Legal",       "points": ["...", "...", "..."]}},
    {{"kind": "financial",   "icon": "money",  "title": "Financial",   "points": ["...", "...", "..."]}},
    {{"kind": "operational", "icon": "gear",   "title": "Operational", "points": ["...", "...", "..."]}}
  ],
  "negotiation": "Professional letter to counterparty. Mention top issues. Request amendments. Reference GTPL generally. Business-friendly. Sign off [Your Name]."
}}"""

    client = get_client()
    response = client.chat.completions.create(
        model="gpt-4o",
        max_tokens=8192,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ],
        response_format={"type": "json_object"},
    )

    raw = response.choices[0].message.content.strip()
    json_match = re.search(r"\{.*\}", raw, re.DOTALL)
    if not json_match:
        raise ValueError(f"Model returned non-JSON response: {raw[:300]}")

    data = json.loads(json_match.group())

    clause_results: list[dict] = data.get("clauses", [])
    impact: list[dict] = data.get("impact", _default_impact())
    negotiation: str = data.get("negotiation", "")

    # Enforce: HIGH requires a real GTPL ref
    clause_results = _enforce_high_risk_rule(clause_results)

    # Ensure impact has all three kinds with correct icons
    impact_map = {item["kind"]: item for item in impact}
    for d in _default_impact():
        if d["kind"] not in impact_map:
            impact_map[d["kind"]] = d
        else:
            impact_map[d["kind"]]["icon"] = d["icon"]
    impact = [impact_map[k] for k in ("legal", "financial", "operational")]

    high_clauses   = [c for c in clause_results if c.get("level") == "high"]
    medium_clauses = [c for c in clause_results if c.get("level") == "medium"]
    compliant_clauses = [c for c in clause_results if c.get("level") == "compliant"]

    total = len(clause_results) or 1
    score = max(0, 100 - len(high_clauses) * 12 - len(medium_clauses) * 5)

    n_c, n_m, n_h = len(compliant_clauses), len(medium_clauses), len(high_clauses)
    pct_c = round(n_c / total * 100)
    pct_m = round(n_m / total * 100)
    pct_h = 100 - pct_c - pct_m

    top_risks = []
    for c in (high_clauses + medium_clauses)[:4]:
        top_risks.append({
            "level": "bad" if c.get("level") == "high" else "warn",
            "label": "High Risk" if c.get("level") == "high" else "Medium Risk",
            "title": c.get("title", ""),
            "ref":   c.get("ref", NO_REF),
            "desc":  c.get("issue", ""),
        })

    clauses_out = []
    for c in clause_results:
        entry: dict = {
            "title": c.get("title", ""),
            "ref":   c.get("ref", NO_REF),
            "level": c.get("level", "medium"),
        }
        rec = c.get("recommendation")
        if rec and c.get("level") != "compliant":
            entry["recommendation"] = rec
        clauses_out.append(entry)

    if not negotiation:
        negotiation = _default_negotiation(high_clauses, medium_clauses)

    return {
        "fileName": filename,
        "clausesReviewed": len(clause_results),
        "score": score,
        "counts": {"compliant": n_c, "medium": n_m, "high": n_h},
        "distribution": [
            {"key": "Compliant",   "level": "good", "count": n_c, "pct": pct_c},
            {"key": "Medium Risk", "level": "warn", "count": n_m, "pct": pct_m},
            {"key": "High Risk",   "level": "bad",  "count": n_h, "pct": pct_h},
        ],
        "topRisks": top_risks,
        "clauses":  clauses_out,
        "impact":   impact,
        "negotiation": negotiation,
    }
