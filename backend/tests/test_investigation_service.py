
from datetime import date
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from fastapi import HTTPException

from app.schemas.ride import RideResponse
from app.schemas.payment import PaymentResponse

from app.services.investigation_service import (
    InvestigationService,
    ride_repository,
    payment_repository,
    cache_service
)


@pytest.fixture
def service():
    return InvestigationService()


@pytest.fixture
def ride():

    return RideResponse(
        id="RID-TEST-001",
        customerName="Test Customer",
        driverName="Test Driver",
        pickup="Location A",
        destination="Location B",
        distance=10.0,
        estimatedFare=340.0,
        actualFare=340.0,
        status="Completed",
        cancelledBy=None,
        date=date.today()
    )


def make_payment(
    payment_id="PAY-001",
    amount=340.0,
    status="Success"
):

    return PaymentResponse(
        id=payment_id,
        rideId="RID-TEST-001",
        amount=amount,
        method="UPI",
        status=status,
        transactionId=f"TXN-{payment_id}"
    )


@pytest.fixture
def dependencies(monkeypatch, ride):

    find_ride = Mock(return_value=ride)

    find_payments = Mock(
        return_value=[
            make_payment("PAY-001"),
            make_payment("PAY-002")
        ]
    )

    cache_get = Mock(return_value=None)

    cache_set = Mock()

    monkeypatch.setattr(
        ride_repository,
        "find_by_id",
        find_ride
    )

    monkeypatch.setattr(
        payment_repository,
        "find_by_ride_id",
        find_payments
    )

    monkeypatch.setattr(
        cache_service,
        "get",
        cache_get
    )

    monkeypatch.setattr(
        cache_service,
        "set",
        cache_set
    )

    return SimpleNamespace(
        find_ride=find_ride,
        find_payments=find_payments,
        cache_get=cache_get,
        cache_set=cache_set
    )


# TEST 1: DUPLICATE PAYMENT

def test_duplicate_payment(service, dependencies):

    result = service.investigate_ride("RID-TEST-001")

    assert result["totalPaid"] == 680.0
    assert result["excessPayment"] == 340.0
    assert result["possibleDuplicatePayment"] is True
    assert result["successfulPaymentCount"] == 2


# TEST 2: SINGLE PAYMENT

def test_single_payment(service, dependencies):

    dependencies.find_payments.return_value = [
        make_payment()
    ]

    result = service.investigate_ride("RID-TEST-001")

    assert result["totalPaid"] == 340.0
    assert result["excessPayment"] == 0
    assert result["possibleDuplicatePayment"] is False


# TEST 3: FAILED PAYMENTS EXCLUDED

def test_failed_payment_excluded(
    service,
    dependencies
):

    dependencies.find_payments.return_value = [
        make_payment("PAY-001"),
        make_payment("PAY-002", status="Failed")
    ]

    result = service.investigate_ride("RID-TEST-001")

    assert result["totalPaid"] == 340.0
    assert result["successfulPaymentCount"] == 1
    assert len(result["transactions"]) == 2


# TEST 4: REFUNDED PAYMENTS EXCLUDED

def test_refunded_payment_excluded(
    service,
    dependencies
):

    dependencies.find_payments.return_value = [
        make_payment("PAY-001", status="Refunded")
    ]

    result = service.investigate_ride("RID-TEST-001")

    assert result["totalPaid"] == 0
    assert result["successfulPaymentCount"] == 0


# TEST 5: INCORRECT FARE

def test_fare_difference(
    service,
    ride,
    dependencies
):

    ride.actualFare = 450.0
    ride.estimatedFare = 350.0

    result = service.investigate_ride("RID-TEST-001")

    assert result["fareDifference"] == 100.0


# TEST 6: NEGATIVE FARE DIFFERENCE PREVENTED

def test_negative_fare_difference(
    service,
    ride,
    dependencies
):

    ride.actualFare = 200.0
    ride.estimatedFare = 350.0

    result = service.investigate_ride("RID-TEST-001")

    assert result["fareDifference"] == 0


# TEST 7: DRIVER CANCELLATION

def test_driver_cancellation(
    service,
    ride,
    dependencies
):

    ride.status = "Cancelled"
    ride.cancelledBy = "Driver"

    dependencies.find_payments.return_value = [
        make_payment(amount=120.0)
    ]

    result = service.investigate_ride("RID-TEST-001")

    assert result["driverCancellation"] is True


# TEST 8: CUSTOMER CANCELLATION

def test_customer_cancellation(
    service,
    ride,
    dependencies
):

    ride.status = "Cancelled"
    ride.cancelledBy = "Customer"

    result = service.investigate_ride("RID-TEST-001")

    assert result["driverCancellation"] is False


# TEST 9: DRIVER CANCELLATION WITHOUT PAYMENT

def test_driver_cancellation_without_payment(
    service,
    ride,
    dependencies
):

    ride.status = "Cancelled"
    ride.cancelledBy = "Driver"

    dependencies.find_payments.return_value = []

    result = service.investigate_ride("RID-TEST-001")

    assert result["driverCancellation"] is False
    assert result["totalPaid"] == 0


# TEST 10: NO TRANSACTIONS

def test_no_transactions(service, dependencies):

    dependencies.find_payments.return_value = []

    result = service.investigate_ride("RID-TEST-001")

    assert result["totalPaid"] == 0
    assert result["excessPayment"] == 0
    assert result["successfulPaymentCount"] == 0


# TEST 11: MISSING RIDE

def test_ride_not_found(service, dependencies):

    dependencies.find_ride.return_value = None

    with pytest.raises(HTTPException) as exc:

        service.investigate_ride("RID-UNKNOWN")

    assert exc.value.status_code == 404

    dependencies.find_payments.assert_not_called()
    dependencies.cache_set.assert_not_called()


# TEST 12: CACHE MISS

def test_cache_miss(service, dependencies):

    service.investigate_ride("RID-TEST-001")

    dependencies.cache_get.assert_called_once_with(
        "rideresolve:investigation:RID-TEST-001"
    )

    dependencies.find_ride.assert_called_once_with(
        "RID-TEST-001"
    )

    dependencies.find_payments.assert_called_once_with(
        "RID-TEST-001"
    )


# TEST 13: CACHE STORAGE AND TTL

def test_cache_storage(service, dependencies):

    result = service.investigate_ride("RID-TEST-001")

    dependencies.cache_set.assert_called_once_with(
        "rideresolve:investigation:RID-TEST-001",
        result,
        ttl=300
    )


# TEST 14: CACHE HIT

def test_cache_hit(service, ride, dependencies):

    dependencies.cache_get.return_value = {
        "ride": ride.model_dump(mode="json"),
        "transactions": [
            make_payment().model_dump(mode="json")
        ],
        "totalPaid": 340.0,
        "fareDifference": 0.0,
        "excessPayment": 0.0,
        "possibleDuplicatePayment": False,
        "driverCancellation": False,
        "successfulPaymentCount": 1
    }

    result = service.investigate_ride("RID-TEST-001")

    assert isinstance(result["ride"], RideResponse)

    assert isinstance(
        result["transactions"][0],
        PaymentResponse
    )

    assert result["totalPaid"] == 340.0

    dependencies.find_ride.assert_not_called()
    dependencies.find_payments.assert_not_called()
    dependencies.cache_set.assert_not_called()


# TEST 15: SPLIT PAYMENTS ARE NOT DUPLICATES

def test_split_payments_not_duplicate(
    service,
    dependencies
):

    dependencies.find_payments.return_value = [
        make_payment("PAY-001", amount=170.0),
        make_payment("PAY-002", amount=170.0)
    ]

    result = service.investigate_ride("RID-TEST-001")

    assert result["totalPaid"] == 340.0
    assert result["possibleDuplicatePayment"] is False
    assert result["successfulPaymentCount"] == 2
