
from sqlalchemy import text

from app.db.database import engine
from app.db.redis_client import redis_client


try:

    with engine.connect() as connection:

        result = connection.execute(
            text("SELECT 1")
        )

        print(
            "PostgreSQL connected:",
            result.scalar()
        )

except Exception as exc:

    print("PostgreSQL connection failed:", exc)


try:

    print(
        "Redis connected:",
        redis_client.ping()
    )

except Exception as exc:

    print("Redis connection failed:", exc)
