
from fastapi import APIRouter, status

from app.schemas.refund import (
    RefundRecommendation,
    RefundRequest,
    RefundRecord
)

from app.services.refund_service import refund_service

from app.services.audit_service import audit_service


router = APIRouter(
    prefix="/api/v1/refunds",
    tags=["Refunds"]
)


@router.get(
    "",
    response_model=list[RefundRecord]
)
def get_refunds():

    return refund_service.get_all_refunds()


@router.get(
    "/recommendation/{dispute_id}",
    response_model=RefundRecommendation
)
def calculate_refund(dispute_id: str):

    return refund_service.calculate_refund(
        dispute_id
    )


@router.get(
    "/dispute/{dispute_id}",
    response_model=RefundRecord
)
def get_refund(dispute_id: str):

    return refund_service.get_refund(dispute_id)


@router.post(
    "/{dispute_id}/decision",
    response_model=RefundRecord,
    status_code=status.HTTP_201_CREATED
)
def save_refund_decision(
    dispute_id: str,
    request: RefundRequest
):

    refund = refund_service.save_decision(
        dispute_id,
        request
    )

    action_map = {

        "Approved": "REFUND_APPROVED",

        "Rejected": "REFUND_REJECTED",

        "Manual Review": "MANUAL_REVIEW"

    }

    audit_service.log(

        action_map[refund.decision.value],

        dispute_id,

        (
            f"Refund decision: {refund.decision.value}. "
            f"Refund ID: {refund.id}. "
            f"Approved amount: INR {refund.amount}."
        )

    )

    return refund
