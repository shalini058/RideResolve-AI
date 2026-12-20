
from sqlalchemy import select

from app.db.database import SessionLocal
from app.models.ride import Ride
from app.schemas.ride import RideResponse


class RideRepository:

    def find_all(self):

        with SessionLocal() as db:

            records = db.scalars(
                select(Ride).order_by(Ride.id)
            ).all()

            return [
                RideResponse.model_validate(
                    record,
                    from_attributes=True
                )
                for record in records
            ]

    def find_by_id(self, ride_id: str):

        with SessionLocal() as db:

            record = db.get(Ride, ride_id)

            if record is None:
                return None

            return RideResponse.model_validate(
                record,
                from_attributes=True
            )


ride_repository = RideRepository()
