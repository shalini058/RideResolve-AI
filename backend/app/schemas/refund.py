
from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field, ConfigDict


class RefundDecision(str, Enum):

    APPROVED = "Approved"
    REJECTED = "Rejected"
    MANUAL_REVIEW = "Manual Review"


class RefundRecommendation(BaseModel):

    eligible: bool

    amount: float = Field(ge=0)

    reason: str

    recommendation: str

    requiresManualReview: bool


class RefundRequest(BaseModel):

    model_config = ConfigDict(extra="forbid")

    decision: RefundDecision

    verified: bool = False


class RefundRecord(BaseModel):

    id: str

    disputeId: str

    rideId: str

    amount: float = Field(ge=0)

    reason: str

    decision: RefundDecision

    createdAt: datetime

