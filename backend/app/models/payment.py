
from decimal import Decimal

from sqlalchemy import String, Numeric, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Payment(Base):

    __tablename__ = "payments"

    id: Mapped[str] = mapped_column(
        String(50), primary_key=True
    )

    rideId: Mapped[str] = mapped_column(
        ForeignKey("rides.id"), index=True
    )

    amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2)
    )

    method: Mapped[str] = mapped_column(
        String(30)
    )

    status: Mapped[str] = mapped_column(
        String(30)
    )

    transactionId: Mapped[str] = mapped_column(
        String(100), unique=True
    )
