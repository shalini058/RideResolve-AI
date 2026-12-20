
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from datetime import date, datetime, timezone
from uuid import uuid4
import importlib

import pytest

from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import sessionmaker

from app.db.database import Base, engine

import app.models

from app.models.ride import Ride
from app.models.dispute import Dispute
from app.models.refund import Refund

from app.schemas.refund import (
    RefundRecord,
    RefundDecision
)

repository_module = importlib.import_module(
    "app.repositories.refund_repository"
)


@pytest.fixture(scope="module")
def test_engine():

    url = engine.url.set(
        database="rideresolve_test"
    )

    database = create_engine(
        url,
        pool_pre_ping=True
    )

    assert database.url.database == "rideresolve_test"

    Base.metadata.create_all(database)

    yield database

    database.dispose()


@pytest.fixture
def database(test_engine, monkeypatch):

    session = sessionmaker(
        bind=test_engine,
        autoflush=False
    )

    monkeypatch.setattr(
        repository_module,
        "SessionLocal",
        session
    )

    return session


@pytest.fixture
def records(database):

    suffix = uuid4().hex[:12]

    ride_id = f"RID-TEST-{suffix}"

    dispute_ids = [
        f"DSP-A-{suffix}",
        f"DSP-B-{suffix}"
    ]

    with database.begin() as db:

        db.add(
            Ride(
                id=ride_id,
                customerName="Test Customer",
                driverName="Test Driver",
                pickup="Location A",
                destination="Location B",
                distance=10,
                estimatedFare=340,
                actualFare=340,
                status="Completed",
                cancelledBy=None,
                date=date.today()
            )
        )

        db.flush()

        for dispute_id in dispute_ids:

            db.add(
                Dispute(
                    id=dispute_id,
                    rideId=ride_id,
                    customerName="Test Customer",
                    category="Payment Failure",
                    description="Duplicate payment test.",
                    priority="High",
                    status="Pending",
                    amount=680,
                    createdAt=date.today()
                )
            )

    yield ride_id, dispute_ids

    # Clean up only records created by this test.

    with database.begin() as db:

        refunds = db.scalars(
            select(Refund).where(
                Refund.rideId == ride_id
            )
        ).all()

        for refund in refunds:
            db.delete(refund)

        db.flush()

        for dispute_id in dispute_ids:

            dispute = db.get(Dispute, dispute_id)

            if dispute:
                db.delete(dispute)

        db.flush()

        ride = db.get(Ride, ride_id)

        if ride:
            db.delete(ride)


def make_refund(
    ride_id,
    dispute_id,
    decision=RefundDecision.APPROVED
):

    return RefundRecord(
        id=f"REF-{uuid4().hex.upper()}",
        disputeId=dispute_id,
        rideId=ride_id,
        amount=(
            340
            if decision == RefundDecision.APPROVED
            else 0
        ),
        reason="Integration test",
        decision=decision,
        createdAt=datetime.now(timezone.utc)
    )


# TEST 1: DATABASE CONNECTION

def test_database_connection(test_engine):

    with test_engine.connect() as connection:

        result = connection.execute(
            text("SELECT 1")
        ).scalar()

    assert result == 1


# TEST 2: UNIQUE PARTIAL INDEX EXISTS

def test_unique_refund_index(test_engine):

    with test_engine.connect() as connection:

        result = connection.execute(
            text("""
                SELECT indexdef
                FROM pg_indexes
                WHERE tablename = 'refunds'
                AND schemaname = current_schema()
                AND indexname =
                    'uq_approved_refund_per_ride'
            """)
        ).scalar()

    assert result is not None
    assert "UNIQUE" in result.upper()
    assert "WHERE" in result.upper()
    assert "Approved" in result


# TEST 3: ACTUAL REFUND PERSISTENCE

def test_refund_persistence(database, records):

    ride_id, dispute_ids = records

    repository = repository_module.RefundRepository()

    refund = make_refund(
        ride_id,
        dispute_ids[0]
    )

    saved = repository.save(refund)

    retrieved = repository.find_by_dispute_id(
        dispute_ids[0]
    )

    assert saved.id == retrieved.id
    assert retrieved.amount == 340
    assert retrieved.decision == RefundDecision.APPROVED


# TEST 4: REPEATED APPROVAL BLOCKED

def test_repeated_approval(database, records):

    ride_id, dispute_ids = records

    repository = repository_module.RefundRepository()

    repository.save(
        make_refund(ride_id, dispute_ids[0])
    )

    with pytest.raises(ValueError):

        repository.save(
            make_refund(ride_id, dispute_ids[0])
        )


# TEST 5: DUPLICATE REFUND ACROSS DISPUTES

def test_duplicate_refund_across_disputes(
    database,
    records
):

    ride_id, dispute_ids = records

    repository = repository_module.RefundRepository()

    repository.save(
        make_refund(ride_id, dispute_ids[0])
    )

    with pytest.raises(ValueError):

        repository.save(
            make_refund(ride_id, dispute_ids[1])
        )


# TEST 6: MANUAL REVIEW TO APPROVAL

def test_manual_review_to_approval(
    database,
    records
):

    ride_id, dispute_ids = records

    repository = repository_module.RefundRepository()

    manual = repository.save(
        make_refund(
            ride_id,
            dispute_ids[0],
            RefundDecision.MANUAL_REVIEW
        )
    )

    approved = repository.save(
        make_refund(
            ride_id,
            dispute_ids[0]
        )
    )

    assert approved.id == manual.id
    assert approved.amount == 340
    assert approved.decision == RefundDecision.APPROVED


# TEST 7: CONCURRENT REFUND APPROVAL

def test_concurrent_refund_approval(
    database,
    records
):

    ride_id, dispute_ids = records

    barrier = Barrier(2)

    def approve(dispute_id):

        repository = (
            repository_module.RefundRepository()
        )

        refund = make_refund(
            ride_id,
            dispute_id
        )

        barrier.wait(timeout=10)

        try:

            repository.save(refund)

            return "Approved"

        except ValueError:

            return "Blocked"

    with ThreadPoolExecutor(max_workers=2) as executor:

        results = list(
            executor.map(
                approve,
                dispute_ids
            )
        )

    assert results.count("Approved") == 1
    assert results.count("Blocked") == 1

    with database() as db:

        approved_refunds = db.scalars(
            select(Refund).where(
                Refund.rideId == ride_id,
                Refund.decision == "Approved"
            )
        ).all()

        assert len(approved_refunds) == 1
        assert approved_refunds[0].amount == 340
