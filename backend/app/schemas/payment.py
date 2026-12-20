
from enum import Enum

from pydantic import BaseModel, Field


class PaymentMethod(str, Enum):

    UPI = "UPI"
    CARD = "Card"
    WALLET = "Wallet"
    CASH = "Cash"


class PaymentStatus(str, Enum):

    SUCCESS = "Success"
    FAILED = "Failed"
    REFUNDED = "Refunded"


class PaymentResponse(BaseModel):

    id: str

    rideId: str

    amount: float = Field(ge=0)

    method: PaymentMethod

    status: PaymentStatus

    transactionId: str
