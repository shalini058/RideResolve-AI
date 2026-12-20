
import json
import importlib

from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from app.schemas.dispute import (
    DisputeCategory,
    Priority
)

from app.schemas.refund import RefundRecommendation


ai_module = importlib.import_module(
    "app.services.ai_service"
)


@pytest.fixture
def service():

    return ai_module.AIService()


@pytest.fixture
def dispute():

    return SimpleNamespace(
        id="DSP-TEST-001",
        rideId="RID-TEST-001",
        customerName="Test Customer",
        category=DisputeCategory.PAYMENT_FAILURE,
        priority=Priority.HIGH,
        description="Payment was deducted twice.",
        amount=680.0
    )


@pytest.fixture
def refund():

    return RefundRecommendation(
        eligible=True,
        amount=340.0,
        reason="Possible duplicate payment detected.",
        recommendation="Verify both transactions.",
        requiresManualReview=False
    )


@pytest.fixture
def dependencies(
    monkeypatch,
    dispute,
    refund
):

    get_dispute = Mock(return_value=dispute)

    calculate_refund = Mock(return_value=refund)

    monkeypatch.setattr(
        ai_module.dispute_service,
        "get_dispute",
        get_dispute
    )

    monkeypatch.setattr(
        ai_module.refund_service,
        "calculate_refund",
        calculate_refund
    )

    monkeypatch.setattr(
        ai_module.settings,
        "OPENAI_API_KEY",
        "test-key-not-real"
    )

    monkeypatch.setattr(
        ai_module.settings,
        "OPENAI_MODEL",
        "gpt-4.1-mini"
    )

    client = Mock()

    openai_constructor = Mock(return_value=client)

    monkeypatch.setattr(
        ai_module,
        "OpenAI",
        openai_constructor
    )

    return SimpleNamespace(
        client=client,
        constructor=openai_constructor,
        get_dispute=get_dispute,
        calculate_refund=calculate_refund
    )


def valid_ai_content():

    return {
        "summary": "Possible duplicate payment.",
        "sentiment": "Negative",
        "urgency": "High",
        "rootCause": "Two successful transactions.",
        "recommendedAction": "Verify both payments.",
        "customerResponse": "We are reviewing your payment.",
        "riskFlags": []
    }


def mock_response(content):

    return SimpleNamespace(
        choices=[
            SimpleNamespace(
                message=SimpleNamespace(
                    content=content
                )
            )
        ]
    )


# TEST 1: FALLBACK WITHOUT API KEY

def test_no_api_key(
    service,
    dependencies,
    monkeypatch
):

    monkeypatch.setattr(
        ai_module.settings,
        "OPENAI_API_KEY",
        ""
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.analysisMode == "Rule-Based"
    assert result.model == "Internal Rule Engine"
    assert result.refundRecommendation.amount == 340.0

    dependencies.constructor.assert_not_called()


# TEST 2: SUCCESSFUL MOCKED LLM RESPONSE

def test_successful_llm_analysis(
    service,
    dependencies
):

    dependencies.client.chat.completions.create.return_value = (
        mock_response(
            json.dumps(valid_ai_content())
        )
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.analysisMode == "LLM"
    assert result.model == "gpt-4.1-mini"
    assert result.sentiment == "Negative"
    assert result.urgency == "High"

    dependencies.client.chat.completions.create.assert_called_once()


# TEST 3: PROVIDER FAILURE FALLBACK

def test_provider_failure(
    service,
    dependencies
):

    dependencies.client.chat.completions.create.side_effect = (
        RuntimeError("Provider unavailable")
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.analysisMode == "Rule-Based"
    assert result.model == "Internal Rule Engine"
    assert result.refundRecommendation.amount == 340.0


# TEST 4: TIMEOUT FALLBACK

def test_timeout_fallback(
    service,
    dependencies
):

    dependencies.client.chat.completions.create.side_effect = (
        TimeoutError("Request timed out")
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.analysisMode == "Rule-Based"


# TEST 5: INVALID JSON RESPONSE

def test_invalid_json(
    service,
    dependencies
):

    dependencies.client.chat.completions.create.return_value = (
        mock_response("Invalid JSON response")
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.analysisMode == "Rule-Based"


# TEST 6: EMPTY LLM RESPONSE

def test_empty_response(
    service,
    dependencies
):

    dependencies.client.chat.completions.create.return_value = (
        mock_response(None)
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.analysisMode == "Rule-Based"


# TEST 7: INVALID RESPONSE SCHEMA

def test_invalid_response_schema(
    service,
    dependencies
):

    content = valid_ai_content()

    content["sentiment"] = "Unknown"

    dependencies.client.chat.completions.create.return_value = (
        mock_response(json.dumps(content))
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.analysisMode == "Rule-Based"


# TEST 8: MANUAL REVIEW RISK FLAG

def test_manual_review_risk_flag(
    service,
    dispute,
    refund
):

    refund.requiresManualReview = True

    result = service.fallback_analysis(
        dispute,
        refund
    )

    assert "Manual verification required" in result.riskFlags


# TEST 9: NO MANUAL REVIEW RISK FLAG

def test_no_manual_review_risk_flag(
    service,
    dispute,
    refund
):

    result = service.fallback_analysis(
        dispute,
        refund
    )

    assert result.riskFlags == []


# TEST 10: REFUND AMOUNT CANNOT BE OVERRIDDEN

def test_llm_cannot_override_refund(
    service,
    dependencies
):

    content = valid_ai_content()

    content["refundRecommendation"] = {
        "eligible": True,
        "amount": 999999
    }

    dependencies.client.chat.completions.create.return_value = (
        mock_response(json.dumps(content))
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.refundRecommendation.amount == 340.0


# TEST 11: DISPUTE ID PRESERVED

def test_dispute_id_preserved(
    service,
    dependencies
):

    dependencies.client.chat.completions.create.return_value = (
        mock_response(json.dumps(valid_ai_content()))
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.disputeId == "DSP-TEST-001"
    assert result.generatedAt


# TEST 12: CLIENT INITIALIZATION FAILURE

def test_client_initialization_failure(
    service,
    dependencies
):

    dependencies.constructor.side_effect = (
        RuntimeError("Client initialization failed")
    )

    result = service.analyze_dispute("DSP-TEST-001")

    assert result.analysisMode == "Rule-Based"
    assert result.refundRecommendation.amount == 340.0
