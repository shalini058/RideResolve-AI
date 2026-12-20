
from datetime import date
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.main import app

from app.schemas.dispute import DisputeResponse

from app.api.disputes import (
    dispute_service,
    audit_service
)


@pytest.fixture
def client():

    with TestClient(app) as test_client:

        yield test_client


@pytest.fixture
def payload():

    return {
        "rideId": "RID-TEST-001",
        "customerName": "Test Customer",
        "category": "Payment Failure",
        "description": "Payment was deducted twice.",
        "priority": "High",
        "amount": 680.0
    }


@pytest.fixture
def dispute(payload):

    return DisputeResponse(
        **payload,
        id="DSP-TEST-001",
        status="Pending",
        createdAt=date.today()
    )


@pytest.fixture
def dependencies(monkeypatch, dispute):

    get_all = Mock(return_value=[dispute])

    get_one = Mock(return_value=dispute)

    create = Mock(return_value=dispute)

    updated_dispute = dispute.model_copy(
        update={"status": dispute.status.__class__.RESOLVED}
    )

    update = Mock(return_value=updated_dispute)

    delete = Mock(return_value=None)

    audit = Mock()

    monkeypatch.setattr(
        dispute_service,
        "get_all_disputes",
        get_all
    )

    monkeypatch.setattr(
        dispute_service,
        "get_dispute",
        get_one
    )

    monkeypatch.setattr(
        dispute_service,
        "create_dispute",
        create
    )

    monkeypatch.setattr(
        dispute_service,
        "update_dispute",
        update
    )

    monkeypatch.setattr(
        dispute_service,
        "delete_dispute",
        delete
    )

    monkeypatch.setattr(
        audit_service,
        "log",
        audit
    )

    return SimpleNamespace(
        get_all=get_all,
        get_one=get_one,
        create=create,
        update=update,
        delete=delete,
        audit=audit
    )


# TEST 1: ROOT ENDPOINT

def test_root_endpoint(client):

    response = client.get("/")

    assert response.status_code == 200


# TEST 2: GET ALL DISPUTES

def test_get_disputes(client, dependencies):

    response = client.get("/api/v1/disputes")

    assert response.status_code == 200
    assert len(response.json()) == 1

    dependencies.get_all.assert_called_once()


# TEST 3: GET SINGLE DISPUTE

def test_get_dispute(client, dependencies):

    response = client.get(
        "/api/v1/disputes/DSP-TEST-001"
    )

    assert response.status_code == 200
    assert response.json()["id"] == "DSP-TEST-001"


# TEST 4: DISPUTE NOT FOUND

def test_dispute_not_found(client, dependencies):

    dependencies.get_one.side_effect = HTTPException(
        status_code=404,
        detail="Dispute not found."
    )

    response = client.get(
        "/api/v1/disputes/DSP-UNKNOWN"
    )

    assert response.status_code == 404
    assert response.json()["success"] is False


# TEST 5: CREATE DISPUTE

def test_create_dispute(
    client,
    payload,
    dependencies
):

    response = client.post(
        "/api/v1/disputes",
        json=payload
    )

    assert response.status_code == 201
    assert response.json()["status"] == "Pending"

    dependencies.create.assert_called_once()
    dependencies.audit.assert_called_once()


# TEST 6: INVALID NEGATIVE AMOUNT

def test_negative_amount(
    client,
    payload,
    dependencies
):

    payload["amount"] = -100

    response = client.post(
        "/api/v1/disputes",
        json=payload
    )

    assert response.status_code == 422

    dependencies.create.assert_not_called()
    dependencies.audit.assert_not_called()


# TEST 7: INVALID CATEGORY

def test_invalid_category(
    client,
    payload,
    dependencies
):

    payload["category"] = "Invalid Category"

    response = client.post(
        "/api/v1/disputes",
        json=payload
    )

    assert response.status_code == 422

    dependencies.create.assert_not_called()


# TEST 8: MISSING REQUIRED FIELD

def test_missing_customer_name(
    client,
    payload,
    dependencies
):

    del payload["customerName"]

    response = client.post(
        "/api/v1/disputes",
        json=payload
    )

    assert response.status_code == 422


# TEST 9: INVALID DESCRIPTION

def test_short_description(
    client,
    payload,
    dependencies
):

    payload["description"] = "Bad"

    response = client.post(
        "/api/v1/disputes",
        json=payload
    )

    assert response.status_code == 422


# TEST 10: INVALID PRIORITY

def test_invalid_priority(
    client,
    payload,
    dependencies
):

    payload["priority"] = "Unknown"

    response = client.post(
        "/api/v1/disputes",
        json=payload
    )

    assert response.status_code == 422


# TEST 11: EXTRA FIELDS REJECTED

def test_extra_fields_rejected(
    client,
    payload,
    dependencies
):

    payload["unauthorizedField"] = True

    response = client.post(
        "/api/v1/disputes",
        json=payload
    )

    assert response.status_code == 422


# TEST 12: UPDATE DISPUTE STATUS

def test_update_dispute(client, dependencies):

    response = client.patch(
        "/api/v1/disputes/DSP-TEST-001",
        json={"status": "Resolved"}
    )

    assert response.status_code == 200
    assert response.json()["status"] == "Resolved"

    dependencies.update.assert_called_once()
    dependencies.audit.assert_called_once()


# TEST 13: INVALID STATUS

def test_invalid_status(client, dependencies):

    response = client.patch(
        "/api/v1/disputes/DSP-TEST-001",
        json={"status": "Invalid"}
    )

    assert response.status_code == 422

    dependencies.update.assert_not_called()


# TEST 14: DELETE DISPUTE

def test_delete_dispute(client, dependencies):

    response = client.delete(
        "/api/v1/disputes/DSP-TEST-001"
    )

    assert response.status_code == 204
    assert response.content == b""

    dependencies.delete.assert_called_once()
    dependencies.audit.assert_called_once()


# TEST 15: DELETE MISSING DISPUTE

def test_delete_missing_dispute(
    client,
    dependencies
):

    dependencies.delete.side_effect = HTTPException(
        status_code=404,
        detail="Dispute not found."
    )

    response = client.delete(
        "/api/v1/disputes/DSP-UNKNOWN"
    )

    assert response.status_code == 404

    dependencies.audit.assert_not_called()


# TEST 16: UNKNOWN ENDPOINT

def test_unknown_endpoint(client):

    response = client.get("/api/v1/unknown")

    assert response.status_code == 404


# TEST 17: INVALID HTTP METHOD

def test_invalid_http_method(client):

    response = client.put("/api/v1/disputes")

    assert response.status_code == 405


# TEST 18: VALIDATION ERROR STRUCTURE

def test_validation_error_structure(
    client,
    dependencies
):

    response = client.post(
        "/api/v1/disputes",
        json={}
    )

    assert response.status_code == 422

    body = response.json()

    assert body["success"] is False
    assert body["statusCode"] == 422
    assert "errors" in body
