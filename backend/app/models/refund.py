
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import (
    String,
    Text,
    Numeric,
    DateTime,
    ForeignKey,
    Index,
    text
)

from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Refund(Base):

    __tablename__ = "refunds"

    __table_args__ = (

        Index(
            "uq_approved_refund_per_ride",
            "rideId",
            unique=True,
            postgresql_where=text(
                "decision = 'Approved'"
            )
        ),

    )

    id: Mapped[str] = mapped_column(
        String(50), primary_key=True
    )

    disputeId: Mapped[str] = mapped_column(
        ForeignKey("disputes.id"),
        unique=True
    )

    rideId: Mapped[str] = mapped_column(
        ForeignKey("rides.id"),
        index=True
    )

    amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2)
    )

    reason: Mapped[str] = mapped_column(Text)

    decision: Mapped[str] = mapped_column(
        String(30)
    )

    createdAt: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

