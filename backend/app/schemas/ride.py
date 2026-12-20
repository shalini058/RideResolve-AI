
from datetime import date
from enum import Enum

from pydantic import BaseModel, Field


class RideStatus(str, Enum):

    COMPLETED = "Completed"
    CANCELLED = "Cancelled"


class CancelledBy(str, Enum):

    DRIVER = "Driver"
    CUSTOMER = "Customer"


class RideResponse(BaseModel):

    id: str

    customerName: str

    driverName: str

    pickup: str

    destination: str

    distance: float = Field(ge=0)

    estimatedFare: float = Field(ge=0)

    actualFare: float = Field(ge=0)

    status: RideStatus

    cancelledBy: CancelledBy | None = None

    date: date
