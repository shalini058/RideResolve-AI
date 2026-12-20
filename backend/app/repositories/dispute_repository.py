
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from fastapi import HTTPException

from app.db.database import SessionLocal
from app.models.dispute import Dispute
from app.schemas.dispute import DisputeResponse


class DisputeRepository:

    def find_all(self):

        with SessionLocal() as db:

            records = db.scalars(
                select(Dispute).order_by(
                    Dispute.createdAt.desc(),
                    Dispute.id
                )
            ).all()

            return [
                DisputeResponse.model_validate(
                    record,
                    from_attributes=True
                )
                for record in records
            ]

    def find_by_id(self, dispute_id: str):

        with SessionLocal() as db:

            record = db.get(Dispute, dispute_id)

            if record is None:
                return None

            return DisputeResponse.model_validate(
                record,
                from_attributes=True
            )

    def save(self, dispute: DisputeResponse):

        with SessionLocal.begin() as db:

            record = Dispute(
                **dispute.model_dump(mode="json")
            )

            record.createdAt = dispute.createdAt

            db.add(record)
            db.flush()

            return DisputeResponse.model_validate(
                record,
                from_attributes=True
            )

    def update(self, dispute_id: str, updates: dict):

        with SessionLocal.begin() as db:

            record = db.get(
                Dispute,
                dispute_id,
                with_for_update=True
            )

            if record is None:
                return None

            for key, value in updates.items():

                setattr(
                    record,
                    key,
                    getattr(value, "value", value)
                )

            db.flush()

            return DisputeResponse.model_validate(
                record,
                from_attributes=True
            )

    def delete(self, dispute_id: str):

        try:

            with SessionLocal.begin() as db:

                record = db.get(Dispute, dispute_id)

                if record is None:
                    return False

                db.delete(record)
                db.flush()

                return True

        except IntegrityError as exc:

            raise HTTPException(
                status_code=409,
                detail="Dispute has linked records and cannot be deleted."
            ) from exc


dispute_repository = DisputeRepository()
