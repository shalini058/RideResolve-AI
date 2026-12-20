
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

from app.core.exceptions import (
    register_exception_handlers
)

from app.api.health import router as health_router
from app.api.disputes import router as dispute_router
from app.api.rides import router as ride_router
from app.api.payments import router as payment_router
from app.api.refunds import router as refund_router
from app.api.ai import router as ai_router
from app.api.audit import router as audit_router


app = FastAPI(

    title=settings.APP_NAME,

    version=settings.APP_VERSION,

    description=(
        "Intelligent Ride Dispute Resolution "
        "and Refund Management Platform"
    )

)


# CORS Configuration

origins = [

    "http://localhost:5173",

    "http://localhost:5174",

    settings.FRONTEND_URL

]


app.add_middleware(

    CORSMiddleware,

    allow_origins=list(set(origins)),

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"]

)


# Global Exception Handlers

register_exception_handlers(app)


# Register Routers

app.include_router(health_router)

app.include_router(dispute_router)

app.include_router(ride_router)

app.include_router(payment_router)

app.include_router(refund_router)

app.include_router(ai_router)

app.include_router(audit_router)


@app.get("/", tags=["Root"])
def root():

    return {

        "message": "Welcome to RideResolve AI Backend",

        "version": settings.APP_VERSION,

        "documentation": "/docs"

    }
