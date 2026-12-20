
from datetime import date
from decimal import Decimal

from sqlalchemy import String, Text, Numeric, Date
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Dispute(Base):

    __tablename__ = "disputes"

    id: Mapped[str] = mapped_column(
        String(50), primary_key=True
    )

    rideId: Mapped[str] = mapped_column(
        String(50), index=True
    )

    customerName: Mapped[str] = mapped_column(
        String(100)
    )

    category: Mapped[str] = mapped_column(
        String(50)
    )

    description: Mapped[str] = mapped_column(Text)

    priority: Mapped[str] = mapped_column(
        String(20), default="Medium"
    )

    status: Mapped[str] = mapped_column(
        String(30), default="Pending", index=True
    )

    amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2)
    )

    createdAt: Mapped[date] = mapped_column(
        Date, default=date.today
    )
