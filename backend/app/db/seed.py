
from datetime import date

from sqlalchemy.dialects.postgresql import insert

from app.db.database import SessionLocal
from app.db.init_db import init_db
from app.models.ride import Ride
from app.models.payment import Payment


def seed_database():

    init_db()

    rides = [
        ("RID-501", "Rahul Sharma", "Vikram Singh",
         "Salt Lake", "Park Street", 12.5,
         350, 450, "Completed", None),

        ("RID-502", "Priya Singh", "Raj Kumar",
         "New Town", "Airport", 8.2,
         280, 120, "Cancelled", "Driver"),

        ("RID-503", "Amit Kumar", "Suresh Das",
         "Howrah Station", "Salt Lake", 15.4,
         340, 340, "Completed", None),

        ("RID-504", "Neha Verma", "Manoj Singh",
         "Park Street", "New Town", 14,
         400, 400, "Completed", None),

        ("RID-505", "Rohit Das", "Ramesh Roy",
         "Howrah", "Esplanade", 6.5,
         200, 350, "Completed", None),

        ("RID-506", "Anjali Roy", "Ajay Kumar",
         "Sector V", "New Town", 5,
         180, 100, "Cancelled", "Driver"),

        ("RID-507", "Shreya Sharma", "Arjun Das",
         "Salt Lake", "Howrah", 12,
         350, 350, "Completed", None)
    ]

    payments = [
        ("PAY-001", "RID-501", 450, "UPI"),
        ("PAY-002", "RID-502", 120, "Card"),
        ("PAY-003", "RID-503", 340, "UPI"),
        ("PAY-004", "RID-503", 340, "UPI"),
        ("PAY-005", "RID-504", 400, "Card"),
        ("PAY-006", "RID-505", 350, "UPI"),
        ("PAY-007", "RID-506", 100, "Wallet"),
        ("PAY-008", "RID-507", 350, "UPI"),
        ("PAY-009", "RID-507", 350, "UPI")
    ]

    with SessionLocal.begin() as db:

        for ride in rides:

            statement = insert(Ride).values(
                id=ride[0],
                customerName=ride[1],
                driverName=ride[2],
                pickup=ride[3],
                destination=ride[4],
                distance=ride[5],
                estimatedFare=ride[6],
                actualFare=ride[7],
                status=ride[8],
                cancelledBy=ride[9],
                date=date(2026, 12, 20)
            ).on_conflict_do_nothing()

            db.execute(statement)

        for index, payment in enumerate(payments, 1):

            statement = insert(Payment).values(
                id=payment[0],
                rideId=payment[1],
                amount=payment[2],
                method=payment[3],
                status="Success",
                transactionId=f"TXN-{10000 + index}"
            ).on_conflict_do_nothing()

            db.execute(statement)

    print("Database seeding completed.")
    print("7 sample rides and 9 sample payments configured.")


if __name__ == "__main__":

    seed_database()
