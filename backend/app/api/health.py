
import logging

from datetime import datetime, timezone

from fastapi import APIRouter
from sqlalchemy import text

from app.core.config import settings
from app.db.database import engine
from app.db.redis_client import redis_client


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1",
    tags=["Health"]
)


def check_database():

    try:

        with engine.connect() as connection:

            connection.execute(text("SELECT 1"))

        return "Connected"

    except Exception as exc:

        logger.warning(
            "Database health check failed: %s",
            type(exc).__name__
        )

        return "Unavailable"


def check_cache():

    try:

        if redis_client.ping():

            return "Connected"

        return "Unavailable"

    except Exception as exc:

        logger.warning(
            "Redis health check failed: %s",
            type(exc).__name__
        )

        return "Unavailable"


@router.get("/health")
def health_check():

    database_status = check_database()

    cache_status = check_cache()

    ai_configured = bool(
        settings.OPENAI_API_KEY.strip()
    )

    overall_status = (
        "healthy"
        if database_status == "Connected"
        and cache_status == "Connected"
        else "degraded"
    )

    return {

        "status": overall_status,

        "application": settings.APP_NAME,

        "version": settings.APP_VERSION,

        "environment": settings.APP_ENV,

        "services": {

            "backend": "Running",

            "database": database_status,

            "cache": cache_status,

            "ai": (
                "Configured"
                if ai_configured
                else "Rule-Based Only"
            ),

        },

        "configuration": {

            "backendFramework": "FastAPI",

            "databaseEngine": "PostgreSQL",

            "cacheEngine": "Redis",

            "aiProvider": (
                "OpenAI"
                if ai_configured
                else "Internal Rule Engine"
            ),

            "aiModel": (
                settings.OPENAI_MODEL
                if ai_configured
                else "Not Configured"
            ),

            "fallbackEnabled": True,

            "refundMode": "Simulation Only",

            "humanApprovalRequired": True,

            "duplicateRefundProtection": True,

            "authenticationEnabled": False,

        },

        "checkedAt": datetime.now(
            timezone.utc
        ).isoformat(),

    }
