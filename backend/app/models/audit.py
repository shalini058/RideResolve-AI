
from datetime import datetime, timezone

from sqlalchemy import String, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class AuditLog(Base):

    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(
        String(50), primary_key=True
    )

    action: Mapped[str] = mapped_column(
        String(50), index=True
    )

    entityId: Mapped[str] = mapped_column(
        String(50), index=True
    )

    description: Mapped[str] = mapped_column(Text)

    performedBy: Mapped[str] = mapped_column(
        String(100), default="System"
    )

    createdAt: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )
