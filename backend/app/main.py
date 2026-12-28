
import logging
import time
import uuid

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.logging_config import setup_logging
from app.routers import recruiter, candidate


# --------------------------------------------------
# Logging Configuration
# --------------------------------------------------

setup_logging()

logger = logging.getLogger(__name__)


# --------------------------------------------------
# FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="TalentLens API",
    description="AI-powered Resume Screening Platform",
    version="1.0.0",
)


# --------------------------------------------------
# CORS Configuration
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Request Logging Middleware
# --------------------------------------------------

@app.middleware("http")
async def log_requests(request: Request, call_next):

    request_id = str(uuid.uuid4())
    start_time = time.perf_counter()

    logger.info(
        "Request started | ID: %s | Method: %s | Path: %s",
        request_id,
        request.method,
        request.url.path,
    )

    try:
        response = await call_next(request)

        process_time = time.perf_counter() - start_time

        response.headers["X-Request-ID"] = request_id
        response.headers["X-Process-Time"] = str(
            round(process_time, 4)
        )

        logger.info(
            "Request completed | ID: %s | Status: %s | Duration: %.4fs",
            request_id,
            response.status_code,
            process_time,
        )

        return response

    except Exception:
        process_time = time.perf_counter() - start_time

        logger.exception(
            "Request failed | ID: %s | Path: %s | Duration: %.4fs",
            request_id,
            request.url.path,
            process_time,
        )

        raise


# --------------------------------------------------
# Global Exception Handler
# --------------------------------------------------

@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception(
        "Unhandled exception | Method: %s | Path: %s",
        request.method,
        request.url.path,
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "An unexpected internal server error occurred.",
        },
    )


# --------------------------------------------------
# API Routers
# --------------------------------------------------

app.include_router(
    recruiter.router,
    prefix="/api/recruiter",
    tags=["Recruiter"],
)

app.include_router(
    candidate.router,
    prefix="/api/candidate",
    tags=["Candidate"],
)


# --------------------------------------------------
# Root Endpoint
# --------------------------------------------------

@app.get("/", tags=["General"])
async def root():

    return {
        "success": True,
        "message": "Welcome to TalentLens API",
        "version": app.version,
    }


# --------------------------------------------------
# Health Check
# --------------------------------------------------

@app.get("/health", tags=["General"])
async def health_check():

    return {
        "success": True,
        "status": "healthy",
    }


# --------------------------------------------------
# Application Startup and Shutdown
# --------------------------------------------------

@app.on_event("startup")
async def startup_event():

    logger.info("TalentLens API is starting...")


@app.on_event("shutdown")
async def shutdown_event():

    logger.info("TalentLens API is shutting down...")
