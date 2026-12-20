
from fastapi import APIRouter, HTTPException

from app.schemas.ride import RideResponse

from app.repositories.ride_repository import (
    ride_repository
)

from app.services.investigation_service import (
    investigation_service
)


router = APIRouter(
    prefix="/api/v1/rides",
    tags=["Rides"]
)


# Get all rides

@router.get(
    "",
    response_model=list[RideResponse]
)
def get_rides():

    return ride_repository.find_all()


# Get ride by ID

@router.get(
    "/{ride_id}",
    response_model=RideResponse
)
def get_ride(ride_id: str):

    ride = ride_repository.find_by_id(ride_id)

    if ride is None:

        raise HTTPException(
            status_code=404,
            detail="Ride not found."
        )

    return ride


# Investigate ride and payments

@router.get("/{ride_id}/investigation")
def investigate_ride(ride_id: str):

    return investigation_service.investigate_ride(
        ride_id
    )
