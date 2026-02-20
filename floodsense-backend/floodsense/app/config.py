from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost:5432/floodsense"
    APP_ENV: str = "development"
    SECRET_KEY: str = "change-me"
    DEBUG: bool = True

    # Alert thresholds
    CRITICAL_THRESHOLD: float = 0.75
    HIGH_THRESHOLD: float = 0.55
    MODERATE_THRESHOLD: float = 0.35

    # SMS - Africa's Talking
    AT_API_KEY: str = ""
    AT_USERNAME: str = "sandbox"
    AT_SENDER_ID: str = "FloodSense"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings():
    return Settings()
