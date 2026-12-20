
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.db.database import SessionLocal

from app.models.refund import Refund
from app.models.dispute import Dispute

from app.schemas.refund import (
    RefundRecord,
    RefundDecision
)


class RefundRepository:

    def find_all(self):

        with SessionLocal() as db:

            records = db.scalars(
                select(Refund).order_by(
                    Refund.createdAt.desc()
                )
            ).all()

            return [
                RefundRecord.model_validate(
                    record,
                    from_attributes=True
                )
                for record in records
            ]

    def find_by_dispute_id(self, dispute_id: str):

        with SessionLocal() as db:

            record = db.scalar(
                select(Refund).where(
                    Refund.disputeId == dispute_id
                )
            )

            if record is None:
                return None

            return RefundRecord.model_validate(
                record,
                from_attributes=True
            )

    def save(self, refund: RefundRecord):

        try:

            with SessionLocal.begin() as db:

                dispute = db.get(
                    Dispute,
                    refund.disputeId,
                    with_for_update=True
                )

                if dispute is None:

                    raise ValueError(
                        "Dispute no longer exists."
                    )

                existing = db.scalar(
                    select(Refund)
                    .where(
                        Refund.disputeId == refund.disputeId
                    )
                    .with_for_update()
                )

                if existing is not None:

                    if existing.decision != "Manual Review":

                        raise ValueError(
                            "A final refund decision already exists."
                        )

                    if refund.decision == RefundDecision.MANUAL_REVIEW:

                        raise ValueError(
                            "Dispute is already under manual review."
                        )

                if refund.decision == RefundDecision.APPROVED:

                    approved = db.scalar(
                        select(Refund).where(
                            Refund.rideId == refund.rideId,
                            Refund.decision == "Approved"
                        )
                    )

                    if approved is not None:

                        raise ValueError(
                            "An approved refund already exists for this ride."
                        )

                if existing is not None:

                    existing.amount = refund.amount
                    existing.reason = refund.reason
                    existing.decision = refund.decision.value
                    existing.createdAt = refund.createdAt

                    record = existing

                else:

                    record = Refund(
                        id=refund.id,
                        disputeId=refund.disputeId,
                        rideId=refund.rideId,
                        amount=refund.amount,
                        reason=refund.reason,
                        decision=refund.decision.value,
                        createdAt=refund.createdAt
                    )

                    db.add(record)

                db.flush()

                return RefundRecord.model_validate(
                    record,
                    from_attributes=True
                )

        except IntegrityError as exc:

            raise ValueError(
                "Refund conflicts with an existing record or invalid reference."
            ) from exc


refund_repository = RefundRepository()
