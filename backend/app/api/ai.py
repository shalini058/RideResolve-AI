
from fastapi import APIRouter

from app.schemas.ai import AIAnalysisResponse

from app.services.ai_service import ai_service

from app.services.audit_service import audit_service


router = APIRouter(
    prefix="/api/v1/ai",
    tags=["AI Analysis"]
)


@router.post(
    "/analyze/{dispute_id}",
    response_model=AIAnalysisResponse
)
def analyze_dispute(dispute_id: str):

    analysis = ai_service.analyze_dispute(
        dispute_id
    )

    audit_service.log(

        "ANALYSIS_GENERATED",

        dispute_id,

        (
            f"Analysis generated using "
            f"{analysis.analysisMode}. "
            f"Potential refund: INR "
            f"{analysis.refundRecommendation.amount}."
        )

    )

    return analysis
