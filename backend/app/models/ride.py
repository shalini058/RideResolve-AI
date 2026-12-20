
from datetime import date
from decimal import Decimal

from sqlalchemy import String, Numeric, Date, Float
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Ride(Base):

    __tablename__ = "rides"

    id: Mapped[str] = mapped_column(
        String(50), primary_key=True
    )

    customerName: Mapped[str] = mapped_column(
        String(100)
    )

    driverName: Mapped[str] = mapped_column(
        String(100)
    )

    pickup: Mapped[str] = mapped_column(
        String(255)
    )

    destination: Mapped[str] = mapped_column(
        String(255)
    )

    distance: Mapped[float] = mapped_column(Float)

    estimatedFare: Mapped[Decimal] = mapped_column(
        Numeric(12, 2)
    )

    actualFare: Mapped[Decimal] = mapped_column(
        Numeric(12, 2)
    )

    status: Mapped[str] = mapped_column(
        String(30)
    )

    cancelledBy: Mapped[str | None] = mapped_column(
        String(30), nullable=True
    )

    date: Mapped[date] = mapped_column(Date)
