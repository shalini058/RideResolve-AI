
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import HTTPException

from app.schemas.dispute import DisputeCategory

from app.schemas.refund import (
    RefundRecommendation,
    RefundDecision,
    RefundRequest,
    RefundRecord
)

from app.services.dispute_service import (
    dispute_service
)

from app.services.investigation_service import (
    investigation_service
)

from app.repositories.refund_repository import (
    refund_repository
)


class RefundService:

    def calculate_refund(self, dispute_id: str):

        dispute = dispute_service.get_dispute(
            dispute_id
        )

        try:

            investigation = (
                investigation_service.investigate_ride(
                    dispute.rideId
                )
            )

        except HTTPException as exc:

            if exc.status_code != 404:
                raise

            return RefundRecommendation(
                eligible=False,
                amount=0,
                reason="Ride record not found.",
                recommendation="Verify the ride manually.",
                requiresManualReview=True
            )

        ride = investigation["ride"]

        total_paid = investigation["totalPaid"]

        fare_difference = investigation["fareDifference"]

        excess_payment = investigation["excessPayment"]

        duplicate_payment = (
            investigation["possibleDuplicatePayment"]
        )

        # Validate customer ownership

        if (
            ride.customerName.strip().casefold()
            != dispute.customerName.strip().casefold()
        ):

            return RefundRecommendation(
                eligible=False,
                amount=0,
                reason="Customer and ride records do not match.",
                recommendation="Verify customer ownership.",
                requiresManualReview=True
            )

        # RULE 1: DUPLICATE PAYMENT

        if (
            dispute.category
            == DisputeCategory.PAYMENT_FAILURE
            and duplicate_payment
        ):

            amount = round(
                min(
                    excess_payment,
                    dispute.amount,
                    total_paid
                ),
                2
            )

            return RefundRecommendation(
                eligible=amount > 0,
                amount=amount,
                reason="Possible duplicate payment detected.",
                recommendation=(
                    "Verify both transactions and refund "
                    "the excess payment."
                ),
                requiresManualReview=False
            )

        # RULE 2: DRIVER CANCELLATION

        if (
            dispute.category
            == DisputeCategory.CANCELLATION
            and investigation["driverCancellation"]
        ):

            amount = round(
                min(total_paid, dispute.amount),
                2
            )

            return RefundRecommendation(
                eligible=amount > 0,
                amount=amount,
                reason=(
                    "Driver cancelled the ride, "
                    "but the customer was charged."
                ),
                recommendation=(
                    "Verify cancellation policy and "
                    "refund the applicable charge."
                ),
                requiresManualReview=False
            )

        # RULE 3: INCORRECT FARE

        if (
            dispute.category
            == DisputeCategory.INCORRECT_FARE
            and ride.status == "Completed"
            and fare_difference > 0
        ):

            amount = round(
                min(
                    fare_difference,
                    dispute.amount,
                    total_paid
                ),
                2
            )

            return RefundRecommendation(
                eligible=amount > 0,
                amount=amount,
                reason="Actual fare exceeds estimated fare.",
                recommendation=(
                    "Review tolls, route changes "
                    "and additional charges."
                ),
                requiresManualReview=True
            )

        # RULE 4: DRIVER BEHAVIOR

        if (
            dispute.category
            == DisputeCategory.DRIVER_BEHAVIOR
        ):

            return RefundRecommendation(
                eligible=False,
                amount=0,
                reason=(
                    "Driver behavior complaints "
                    "require human investigation."
                ),
                recommendation=(
                    "Escalate to the appropriate safety team."
                ),
                requiresManualReview=True
            )

        # DEFAULT RULE

        return RefundRecommendation(
            eligible=False,
            amount=0,
            reason="No automatic refund rule matched.",
            recommendation="Investigate manually.",
            requiresManualReview=True
        )

    # GET ALL REFUNDS

    def get_all_refunds(self):

        return refund_repository.find_all()

    # GET REFUND BY DISPUTE ID

    def get_refund(self, dispute_id: str):

        refund = refund_repository.find_by_dispute_id(
            dispute_id
        )

        if refund is None:

            raise HTTPException(
                status_code=404,
                detail="Refund record not found."
            )

        return refund

    # SAVE REFUND DECISION

    def save_decision(
        self,
        dispute_id: str,
        request: RefundRequest
    ):

        dispute = dispute_service.get_dispute(
            dispute_id
        )

        recommendation = self.calculate_refund(
            dispute_id
        )

        if request.decision == RefundDecision.APPROVED:

            if (
                not recommendation.eligible
                or recommendation.amount <= 0
            ):

                raise HTTPException(
                    status_code=400,
                    detail="Dispute is not eligible for a refund."
                )

            if (
                recommendation.requiresManualReview
                and not request.verified
            ):

                raise HTTPException(
                    status_code=400,
                    detail="Manual verification is required."
                )

        refund = RefundRecord(

            id=f"REF-{uuid4().hex.upper()}",

            disputeId=dispute.id,

            rideId=dispute.rideId,

            amount=(
                recommendation.amount
                if request.decision == RefundDecision.APPROVED
                else 0
            ),

            reason=recommendation.reason,

            decision=request.decision,

            createdAt=datetime.now(timezone.utc)

        )

        try:

            return refund_repository.save(refund)

        except ValueError as exc:

            raise HTTPException(
                status_code=409,
                detail=str(exc)
            ) from exc


refund_service = RefundService()
