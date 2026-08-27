import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.database import init_db, SessionLocal
from app.core.logging import logger
from app.api import api_router
from app.models.models import Claim
from app.services.synthetic_data import generate_synthetic_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup tasks
    logger.info(f"Starting {settings.PROJECT_NAME} v{settings.VERSION}")
    init_db()
    
    # Check if database needs initial seeding
    db = SessionLocal()
    try:
        claims_count = db.query(Claim).count()
        if claims_count == 0:
            logger.info("Database is empty. Generating initial synthetic healthcare dataset...")
            generate_synthetic_data(db)
        else:
            logger.info(f"Database contains {claims_count} existing claim records.")
    except Exception as e:
        logger.error(f"Error checking/seeding database on startup: {e}")
    finally:
        db.close()
        
    yield
    # Shutdown tasks
    logger.info("Shutting down ArogyaGuard AI application.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=(
        "ArogyaGuard AI - Healthcare Insurance Claims, Risk & Fraud Intelligence Platform. "
        "Demonstrates synthetic data generation, deterministic business rules engine, "
        "Isolation Forest anomaly detection, supervised ML risk scoring, and SHAP explainable AI."
    ),
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled Exception on {request.method} {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please refer to system logs for diagnosis."}
    )

# Include API Router
app.include_router(api_router)


@app.get("/")
def root():
    return {
        "platform": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "OPERATIONAL",
        "docs_url": "/docs",
        "disclaimer": "Educational and analytical demonstration platform using synthetic data."
    }


@app.get("/health")
def health_check():
    return {"status": "HEALTHY", "environment": settings.ENVIRONMENT}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
