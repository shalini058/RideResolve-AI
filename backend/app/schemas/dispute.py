
from datetime import date
from enum import Enum

from pydantic import BaseModel, Field, ConfigDict


class DisputeStatus(str, Enum):
    PENDING = "Pending"
    IN_PROGRESS = "In Progress"
    RESOLVED = "Resolved"
    REJECTED = "Rejected"


class Priority(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"


class DisputeCategory(str, Enum):
    INCORRECT_FARE = "Incorrect Fare"
    CANCELLATION = "Cancellation"
    PAYMENT_FAILURE = "Payment Failure"
    DRIVER_BEHAVIOR = "Driver Behavior"
    OTHER = "Other"


class DisputeCreate(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
        allow_inf_nan=False
    )

    rideId: str = Field(min_length=1, max_length=50)

    customerName: str = Field(
        min_length=2,
        max_length=100
    )

    category: DisputeCategory

    description: str = Field(
        min_length=10,
        max_length=2000
    )

    priority: Priority = Priority.MEDIUM

    amount: float = Field(ge=0)


class DisputeUpdate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    status: DisputeStatus | None = None

    priority: Priority | None = None


class DisputeResponse(DisputeCreate):

    id: str

    status: DisputeStatus

    createdAt: date
