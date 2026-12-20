
from sqlalchemy import select

from app.db.database import SessionLocal
from app.models.audit import AuditLog
from app.schemas.audit import AuditRecord


class AuditRepository:

    def save(self, record: AuditRecord):

        with SessionLocal.begin() as db:

            audit = AuditLog(
                **record.model_dump()
            )

            db.add(audit)
            db.flush()

            return AuditRecord.model_validate(
                audit,
                from_attributes=True
            )

    def find_all(self):

        with SessionLocal() as db:

            records = db.scalars(
                select(AuditLog).order_by(
                    AuditLog.createdAt.desc()
                )
            ).all()

            return [
                AuditRecord.model_validate(
                    record,
                    from_attributes=True
                )
                for record in records
            ]

    def find_by_entity(self, entity_id: str):

        with SessionLocal() as db:

            records = db.scalars(
                select(AuditLog)
                .where(AuditLog.entityId == entity_id)
                .order_by(AuditLog.createdAt.desc())
            ).all()

            return [
                AuditRecord.model_validate(
                    record,
                    from_attributes=True
                )
                for record in records
            ]


audit_repository = AuditRepository()
