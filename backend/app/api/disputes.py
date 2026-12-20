
from fastapi import APIRouter, Response, status

from app.schemas.dispute import (
    DisputeCreate,
    DisputeUpdate,
    DisputeResponse
)

from app.services.dispute_service import dispute_service

from app.services.audit_service import audit_service


router = APIRouter(
    prefix="/api/v1/disputes",
    tags=["Disputes"]
)


@router.get(
    "",
    response_model=list[DisputeResponse]
)
def get_disputes():

    return dispute_service.get_all_disputes()


@router.get(
    "/{dispute_id}",
    response_model=DisputeResponse
)
def get_dispute(dispute_id: str):

    return dispute_service.get_dispute(dispute_id)


@router.post(
    "",
    response_model=DisputeResponse,
    status_code=status.HTTP_201_CREATED
)
def create_dispute(data: DisputeCreate):

    dispute = dispute_service.create_dispute(data)

    audit_service.log(
        "DISPUTE_CREATED",
        dispute.id,
        f"Dispute created for ride {dispute.rideId}."
    )

    return dispute


@router.patch(
    "/{dispute_id}",
    response_model=DisputeResponse
)
def update_dispute(
    dispute_id: str,
    data: DisputeUpdate
):

    dispute = dispute_service.update_dispute(
        dispute_id,
        data
    )

    audit_service.log(
        "DISPUTE_UPDATED",
        dispute_id,
        f"Dispute updated. Status: {dispute.status.value}."
    )

    return dispute


@router.delete(
    "/{dispute_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_dispute(dispute_id: str):

    dispute_service.delete_dispute(dispute_id)

    audit_service.log(
        "DISPUTE_DELETED",
        dispute_id,
        "Dispute deleted."
    )

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )
