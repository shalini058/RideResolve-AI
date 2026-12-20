
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from fastapi import HTTPException

from app.schemas.dispute import DisputeCategory

from app.schemas.refund import (
    RefundDecision,
    RefundRequest
)

from app.services.refund_service import (
    RefundService,
    dispute_service,
    investigation_service,
    refund_repository
)


# TEST FIXTURES

@pytest.fixture
def service():

    return RefundService()


@pytest.fixture
def dispute():

    return SimpleNamespace(
        id="DSP-TEST-001",
        rideId="RID-TEST-001",
        customerName="Test Customer",
        category=DisputeCategory.PAYMENT_FAILURE,
        amount=680.0
    )


@pytest.fixture
def investigation():

    return {
        "ride": SimpleNamespace(
            customerName="Test Customer",
            status="Completed"
        ),
        "totalPaid": 680.0,
        "fareDifference": 0.0,
        "excessPayment": 340.0,
        "possibleDuplicatePayment": True,
        "driverCancellation": False
    }


@pytest.fixture
def mocked_dependencies(
    monkeypatch,
    dispute,
    investigation
):

    get_dispute = Mock(return_value=dispute)

    investigate_ride = Mock(
        return_value=investigation
    )

    save_refund = Mock(
        side_effect=lambda refund: refund
    )

    find_refund = Mock(return_value=None)

    find_all = Mock(return_value=[])

    monkeypatch.setattr(
        dispute_service,
        "get_dispute",
        get_dispute
    )

    monkeypatch.setattr(
        investigation_service,
        "investigate_ride",
        investigate_ride
    )

    monkeypatch.setattr(
        refund_repository,
        "save",
        save_refund
    )

    monkeypatch.setattr(
        refund_repository,
        "find_by_dispute_id",
        find_refund
    )

    monkeypatch.setattr(
        refund_repository,
        "find_all",
        find_all
    )

    return SimpleNamespace(
        get_dispute=get_dispute,
        investigate_ride=investigate_ride,
        save_refund=save_refund,
        find_refund=find_refund,
        find_all=find_all
    )


# TEST 1: DUPLICATE PAYMENT

def test_duplicate_payment_refund(
    service,
    mocked_dependencies
):

    result = service.calculate_refund(
        "DSP-TEST-001"
    )

    assert result.eligible is True
    assert result.amount == 340.0
    assert result.requiresManualReview is False


# TEST 2: REFUND CANNOT EXCEED CLAIM AMOUNT

def test_refund_limited_to_disputed_amount(
    service,
    dispute,
    mocked_dependencies
):

    dispute.amount = 100.0

    result = service.calculate_refund(dispute.id)

    assert result.eligible is True
    assert result.amount == 100.0


# TEST 3: REFUND CANNOT EXCEED TOTAL PAID

def test_refund_limited_to_total_paid(
    service,
    dispute,
    investigation,
    mocked_dependencies
):

    investigation["totalPaid"] = 200.0

    result = service.calculate_refund(dispute.id)

    assert result.amount == 200.0


# TEST 4: DRIVER CANCELLATION

def test_driver_cancellation_refund(
    service,
    dispute,
    investigation,
    mocked_dependencies
):

    dispute.category = DisputeCategory.CANCELLATION
    dispute.amount = 120.0

    investigation["ride"].status = "Cancelled"
    investigation["totalPaid"] = 120.0
    investigation["driverCancellation"] = True
    investigation["possibleDuplicatePayment"] = False
    investigation["excessPayment"] = 0.0

    result = service.calculate_refund(dispute.id)

    assert result.eligible is True
    assert result.amount == 120.0
    assert result.requiresManualReview is False


# TEST 5: INCORRECT FARE

def test_incorrect_fare_requires_manual_review(
    service,
    dispute,
    investigation,
    mocked_dependencies
):

    dispute.category = DisputeCategory.INCORRECT_FARE
    dispute.amount = 150.0

    investigation["fareDifference"] = 100.0
    investigation["totalPaid"] = 450.0
    investigation["possibleDuplicatePayment"] = False

    result = service.calculate_refund(dispute.id)

    assert result.eligible is True
    assert result.amount == 100.0
    assert result.requiresManualReview is True


# TEST 6: DRIVER BEHAVIOR

def test_driver_behavior_requires_escalation(
    service,
    dispute,
    mocked_dependencies
):

    dispute.category = DisputeCategory.DRIVER_BEHAVIOR

    result = service.calculate_refund(dispute.id)

    assert result.eligible is False
    assert result.amount == 0
    assert result.requiresManualReview is True
    assert "safety team" in result.recommendation


# TEST 7: CUSTOMER OWNERSHIP MISMATCH

def test_customer_ownership_mismatch(
    service,
    dispute,
    investigation,
    mocked_dependencies
):

    investigation["ride"].customerName = "Another Customer"

    result = service.calculate_refund(dispute.id)

    assert result.eligible is False
    assert result.amount == 0
    assert result.requiresManualReview is True
    assert "do not match" in result.reason


# TEST 8: CUSTOMER NAME NORMALIZATION

def test_customer_name_case_insensitive(
    service,
    dispute,
    investigation,
    mocked_dependencies
):

    investigation["ride"].customerName = "  TEST CUSTOMER  "

    result = service.calculate_refund(dispute.id)

    assert result.eligible is True
    assert result.amount == 340.0


# TEST 9: RIDE NOT FOUND

def test_missing_ride_requires_manual_review(
    service,
    dispute,
    mocked_dependencies
):

    mocked_dependencies.investigate_ride.side_effect = (
        HTTPException(
            status_code=404,
            detail="Ride not found"
        )
    )

    result = service.calculate_refund(dispute.id)

    assert result.eligible is False
    assert result.amount == 0
    assert result.requiresManualReview is True


# TEST 10: UNEXPECTED INVESTIGATION ERROR

def test_investigation_error_propagates(
    service,
    dispute,
    mocked_dependencies
):

    mocked_dependencies.investigate_ride.side_effect = (
        HTTPException(
            status_code=503,
            detail="Service unavailable"
        )
    )

    with pytest.raises(HTTPException) as exc:

        service.calculate_refund(dispute.id)

    assert exc.value.status_code == 503


# TEST 11: NO MATCHING REFUND RULE

def test_no_matching_refund_rule(
    service,
    dispute,
    mocked_dependencies
):

    dispute.category = DisputeCategory.OTHER

    result = service.calculate_refund(dispute.id)

    assert result.eligible is False
    assert result.amount == 0
    assert result.requiresManualReview is True


# TEST 12: ZERO DISPUTED AMOUNT

def test_zero_amount_not_eligible(
    service,
    dispute,
    mocked_dependencies
):

    dispute.amount = 0

    result = service.calculate_refund(dispute.id)

    assert result.eligible is False
    assert result.amount == 0


# TEST 13: SUCCESSFUL REFUND APPROVAL

def test_approve_eligible_refund(
    service,
    dispute,
    mocked_dependencies
):

    request = RefundRequest(
        decision=RefundDecision.APPROVED,
        verified=True
    )

    result = service.save_decision(
        dispute.id,
        request
    )

    assert result.decision == RefundDecision.APPROVED
    assert result.amount == 340.0
    assert result.disputeId == dispute.id
    assert result.rideId == dispute.rideId
    assert result.id.startswith("REF-")

    mocked_dependencies.save_refund.assert_called_once()


# TEST 14: INELIGIBLE REFUND APPROVAL BLOCKED

def test_ineligible_refund_approval_blocked(
    service,
    dispute,
    mocked_dependencies
):

    dispute.category = DisputeCategory.OTHER

    request = RefundRequest(
        decision=RefundDecision.APPROVED,
        verified=True
    )

    with pytest.raises(HTTPException) as exc:

        service.save_decision(dispute.id, request)

    assert exc.value.status_code == 400

    mocked_dependencies.save_refund.assert_not_called()


# TEST 15: MANUAL VERIFICATION REQUIRED

def test_unverified_fare_refund_blocked(
    service,
    dispute,
    investigation,
    mocked_dependencies
):

    dispute.category = DisputeCategory.INCORRECT_FARE

    investigation["fareDifference"] = 100.0

    request = RefundRequest(
        decision=RefundDecision.APPROVED,
        verified=False
    )

    with pytest.raises(HTTPException) as exc:

        service.save_decision(dispute.id, request)

    assert exc.value.status_code == 400
    assert "verification" in exc.value.detail

    mocked_dependencies.save_refund.assert_not_called()


# TEST 16: VERIFIED FARE REFUND APPROVED

def test_verified_fare_refund_approved(
    service,
    dispute,
    investigation,
    mocked_dependencies
):

    dispute.category = DisputeCategory.INCORRECT_FARE

    investigation["fareDifference"] = 100.0

    request = RefundRequest(
        decision=RefundDecision.APPROVED,
        verified=True
    )

    result = service.save_decision(
        dispute.id,
        request
    )

    assert result.amount == 100.0
    assert result.decision == RefundDecision.APPROVED


# TEST 17: REJECTED REFUND HAS ZERO AMOUNT

def test_rejected_refund_amount_is_zero(
    service,
    dispute,
    mocked_dependencies
):

    request = RefundRequest(
        decision=RefundDecision.REJECTED,
        verified=False
    )

    result = service.save_decision(
        dispute.id,
        request
    )

    assert result.amount == 0
    assert result.decision == RefundDecision.REJECTED


# TEST 18: MANUAL REVIEW DECISION

def test_manual_review_decision(
    service,
    dispute,
    mocked_dependencies
):

    request = RefundRequest(
        decision=RefundDecision.MANUAL_REVIEW,
        verified=False
    )

    result = service.save_decision(
        dispute.id,
        request
    )

    assert result.amount == 0
    assert result.decision == RefundDecision.MANUAL_REVIEW


# TEST 19: DUPLICATE REFUND CONFLICT HANDLING

def test_duplicate_refund_conflict(
    service,
    dispute,
    mocked_dependencies
):

    mocked_dependencies.save_refund.side_effect = (
        ValueError("Refund already approved for this ride.")
    )

    request = RefundRequest(
        decision=RefundDecision.APPROVED,
        verified=True
    )

    with pytest.raises(HTTPException) as exc:

        service.save_decision(dispute.id, request)

    assert exc.value.status_code == 409
    assert "already approved" in exc.value.detail


# TEST 20: REFUND RECORD NOT FOUND

def test_refund_not_found(
    service,
    mocked_dependencies
):

    with pytest.raises(HTTPException) as exc:

        service.get_refund("DSP-UNKNOWN")

    assert exc.value.status_code == 404


# TEST 21: GET ALL REFUNDS

def test_get_all_refunds(
    service,
    mocked_dependencies
):

    result = service.get_all_refunds()

    assert result == []

    mocked_dependencies.find_all.assert_called_once()
