
from fastapi import APIRouter

from app.schemas.audit import AuditRecord

from app.services.audit_service import audit_service


router = APIRouter(
    prefix="/api/v1/audit",
    tags=["Audit Logs"]
)


@router.get(
    "",
    response_model=list[AuditRecord]
)
def get_audit_logs():

    return audit_service.get_all_logs()


@router.get(
    "/{entity_id}",
    response_model=list[AuditRecord]
)
def get_entity_logs(entity_id: str):

    return audit_service.get_entity_logs(
        entity_id
    )
