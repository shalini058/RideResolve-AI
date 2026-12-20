
from datetime import datetime

from pydantic import BaseModel


class AuditRecord(BaseModel):

    id: str
    action: str
    entityId: str
    description: str
    performedBy: str
    createdAt: datetime
