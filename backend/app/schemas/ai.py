
from typing import Literal
from pydantic import BaseModel, Field

from app.schemas.refund import RefundRecommendation


class AIInsights(BaseModel):

    summary: str

    sentiment: Literal[
        "Positive",
        "Neutral",
        "Negative"
    ]

    urgency: Literal[
        "Low",
        "Medium",
        "High",
        "Critical"
    ]

    rootCause: str

    recommendedAction: str

    customerResponse: str

    riskFlags: list[str] = Field(
        default_factory=list
    )


class AIAnalysisResponse(AIInsights):

    disputeId: str

    refundRecommendation: RefundRecommendation

    analysisMode: Literal[
        "LLM",
        "Rule-Based"
    ]

    model: str

    generatedAt: str
