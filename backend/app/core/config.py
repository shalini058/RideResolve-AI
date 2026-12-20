from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    APP_NAME: str = "RideResolve AI"

    APP_VERSION: str = "1.0.0"

    APP_ENV: str = "development"

    DATABASE_URL: str = (
        "postgresql+psycopg://postgres:postgres"
        "@localhost:5432/rideresolve"
    )

    REDIS_URL: str = "redis://localhost:6379/0"

    OPENAI_API_KEY: str = ""

    OPENAI_MODEL: str = "gpt-4.1-mini"

    FRONTEND_URL: str = "http://localhost:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()