
from datetime import datetime, timezone
from uuid import uuid4

from app.schemas.audit import AuditRecord

from app.repositories.audit_repository import (
    audit_repository
)


class AuditService:

    def log(
        self,
        action: str,
        entity_id: str,
        description: str,
        performed_by: str = "System"
    ):

        record = AuditRecord(

            id=f"AUD-{uuid4().hex.upper()}",

            action=action,

            entityId=entity_id,

            description=description,

            performedBy=performed_by,

            createdAt=datetime.now(timezone.utc)

        )

        return audit_repository.save(record)

    def get_all_logs(self):

        return audit_repository.find_all()

    def get_entity_logs(self, entity_id: str):

        return audit_repository.find_by_entity(
            entity_id
        )


audit_service = AuditService()
