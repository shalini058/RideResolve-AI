
from sqlalchemy import select

from app.db.database import SessionLocal
from app.models.payment import Payment
from app.schemas.payment import PaymentResponse


class PaymentRepository:

    def find_all(self):

        with SessionLocal() as db:

            records = db.scalars(
                select(Payment).order_by(Payment.id)
            ).all()

            return [
                PaymentResponse.model_validate(
                    record,
                    from_attributes=True
                )
                for record in records
            ]

    def find_by_ride_id(self, ride_id: str):

        with SessionLocal() as db:

            records = db.scalars(
                select(Payment)
                .where(Payment.rideId == ride_id)
                .order_by(Payment.id)
            ).all()

            return [
                PaymentResponse.model_validate(
                    record,
                    from_attributes=True
                )
                for record in records
            ]


payment_repository = PaymentRepository()
