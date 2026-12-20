
from datetime import date
from uuid import uuid4

from fastapi import HTTPException

from app.schemas.dispute import (
    DisputeCreate,
    DisputeUpdate,
    DisputeResponse,
    DisputeStatus
)

from app.repositories.dispute_repository import (
    dispute_repository
)


class DisputeService:

    def get_all_disputes(self):

        return dispute_repository.find_all()

    def get_dispute(self, dispute_id: str):

        dispute = dispute_repository.find_by_id(
            dispute_id
        )

        if dispute is None:

            raise HTTPException(
                status_code=404,
                detail="Dispute not found."
            )

        return dispute

    def create_dispute(self, data: DisputeCreate):

        dispute = DisputeResponse(

            id=f"DSP-{uuid4().hex.upper()}",

            **data.model_dump(),

            status=DisputeStatus.PENDING,

            createdAt=date.today()

        )

        return dispute_repository.save(dispute)

    def update_dispute(
        self,
        dispute_id: str,
        data: DisputeUpdate
    ):

        updates = data.model_dump(
            exclude_unset=True,
            exclude_none=True
        )

        if not updates:

            raise HTTPException(
                status_code=400,
                detail="No valid updates provided."
            )

        dispute = dispute_repository.update(
            dispute_id,
            updates
        )

        if dispute is None:

            raise HTTPException(
                status_code=404,
                detail="Dispute not found."
            )

        return dispute

    def delete_dispute(self, dispute_id: str):

        deleted = dispute_repository.delete(
            dispute_id
        )

        if not deleted:

            raise HTTPException(
                status_code=404,
                detail="Dispute not found."
            )


dispute_service = DisputeService()
