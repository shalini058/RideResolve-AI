
from fastapi import APIRouter, HTTPException

from app.schemas.payment import PaymentResponse

from app.repositories.payment_repository import (
    payment_repository
)

from app.repositories.ride_repository import (
    ride_repository
)


router = APIRouter(
    prefix="/api/v1/payments",
    tags=["Payments"]
)


# Get all payments

@router.get(
    "",
    response_model=list[PaymentResponse]
)
def get_payments():

    return payment_repository.find_all()


# Get payments associated with a ride

@router.get(
    "/ride/{ride_id}",
    response_model=list[PaymentResponse]
)
def get_payments_by_ride(ride_id: str):

    ride = ride_repository.find_by_id(ride_id)

    if ride is None:

        raise HTTPException(
            status_code=404,
            detail="Ride not found."
        )

    return payment_repository.find_by_ride_id(
        ride_id
    )
