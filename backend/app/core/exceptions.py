
import logging

from fastapi import FastAPI, Request

from fastapi.exceptions import RequestValidationError

from fastapi.responses import JSONResponse

from starlette.exceptions import (
    HTTPException as StarletteHTTPException
)


logger = logging.getLogger(__name__)


def register_exception_handlers(app: FastAPI):

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(
        request: Request,
        exc: StarletteHTTPException
    ):

        return JSONResponse(

            status_code=exc.status_code,

            headers=exc.headers,

            content={

                "success": False,

                "statusCode": exc.status_code,

                "detail": exc.detail,

                "path": request.url.path

            }

        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request,
        exc: RequestValidationError
    ):

        errors = [

            {

                "field": ".".join(
                    str(item)
                    for item in error["loc"]
                ),

                "message": error["msg"]

            }

            for error in exc.errors()

        ]

        return JSONResponse(

            status_code=422,

            content={

                "success": False,

                "statusCode": 422,

                "detail": "Validation failed.",

                "errors": errors,

                "path": request.url.path

            }

        )

    @app.exception_handler(Exception)
    async def global_exception_handler(
        request: Request,
        exc: Exception
    ):

        logger.error(
            "Unhandled exception on %s",
            request.url.path,
            exc_info=exc
        )

        return JSONResponse(

            status_code=500,

            content={

                "success": False,

                "statusCode": 500,

                "detail": "Internal server error.",

                "path": request.url.path

            }

        )
