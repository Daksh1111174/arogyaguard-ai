import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "ArogyaGuard AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Environment
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DEBUG: bool = True
    
    # Database Settings with SQLite Fallback
    # Default SQLite path inside data folder
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite:///./data/arogyaguard.db"
    )
    
    # CORS Origins
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "*"
    ]
    
    # Demo Data Configuration
    SYNTHETIC_PATIENTS_COUNT: int = 200
    SYNTHETIC_POLICIES_COUNT: int = 200
    SYNTHETIC_PROVIDERS_COUNT: int = 35
    SYNTHETIC_CLAIMS_COUNT: int = 600
    ANOMALY_PERCENTAGE: float = 0.18
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
