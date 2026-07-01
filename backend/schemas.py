from pydantic import BaseModel
from typing import Optional


class Recommendation(BaseModel):
    clause: str
    original: str
    recommended: str
    why: str


class Clause(BaseModel):
    title: str
    ref: str
    level: str  # "compliant" | "medium" | "high"
    recommendation: Optional[Recommendation] = None


class TopRisk(BaseModel):
    level: str   # "bad" | "warn"
    label: str
    title: str
    ref: str
    desc: str


class DistributionItem(BaseModel):
    key: str
    level: str
    count: int
    pct: int


class Counts(BaseModel):
    compliant: int
    medium: int
    high: int


class ImpactItem(BaseModel):
    kind: str
    icon: str
    title: str
    points: list[str]


class AnalysisResponse(BaseModel):
    fileName: str
    clausesReviewed: int
    score: int
    counts: Counts
    distribution: list[DistributionItem]
    topRisks: list[TopRisk]
    clauses: list[Clause]
    impact: list[ImpactItem]
    negotiation: str
