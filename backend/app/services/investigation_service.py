
from fastapi import HTTPException

from app.repositories.ride_repository import ride_repository
from app.repositories.payment_repository import payment_repository

from app.schemas.ride import RideResponse
from app.schemas.payment import PaymentResponse, PaymentStatus

from app.services.cache_service import cache_service


class InvestigationService:

    def investigate_ride(self, ride_id: str):

        cache_key = f"rideresolve:investigation:{ride_id}"

        cached = cache_service.get(cache_key)

        if cached is not None:

            cached["ride"] = RideResponse.model_validate(
                cached["ride"]
            )

            cached["transactions"] = [
                PaymentResponse.model_validate(payment)
                for payment in cached["transactions"]
            ]

            return cached

        ride = ride_repository.find_by_id(ride_id)

        if ride is None:

            raise HTTPException(
                status_code=404,
                detail="Ride not found."
            )

        transactions = payment_repository.find_by_ride_id(
            ride_id
        )

        successful_payments = [

            payment
            for payment in transactions
            if payment.status == PaymentStatus.SUCCESS

        ]

        total_paid = round(
            sum(
                payment.amount
                for payment in successful_payments
            ),
            2
        )

        fare_difference = round(
            max(0, ride.actualFare - ride.estimatedFare),
            2
        )

        excess_payment = round(
            max(0, total_paid - ride.actualFare),
            2
        )

        possible_duplicate_payment = (
            len(successful_payments) > 1
            and excess_payment > 0
        )

        driver_cancellation = (
            ride.status == "Cancelled"
            and ride.cancelledBy == "Driver"
            and total_paid > 0
        )

        result = {

            "ride": ride,

            "transactions": transactions,

            "totalPaid": total_paid,

            "fareDifference": fare_difference,

            "excessPayment": excess_payment,

            "possibleDuplicatePayment":
                possible_duplicate_payment,

            "driverCancellation":
                driver_cancellation,

            "successfulPaymentCount":
                len(successful_payments)

        }

        cache_service.set(
            cache_key,
            result,
            ttl=300
        )

        return result


investigation_service = InvestigationService()
