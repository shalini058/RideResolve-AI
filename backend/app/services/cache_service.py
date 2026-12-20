
import json
import logging

from redis.exceptions import RedisError
from fastapi.encoders import jsonable_encoder

from app.db.redis_client import redis_client


logger = logging.getLogger(__name__)


class CacheService:

    def get(self, key: str):

        try:

            value = redis_client.get(key)

            if value is not None:
                return json.loads(value)

        except (RedisError, ValueError):

            logger.warning("Cache read failed: %s", key)

        return None

    def set(self, key: str, value, ttl: int = 300):

        try:

            redis_client.setex(
                key,
                ttl,
                json.dumps(jsonable_encoder(value))
            )

        except RedisError:

            logger.warning("Cache write failed: %s", key)

    def delete(self, key: str):

        try:

            redis_client.delete(key)

        except RedisError:

            logger.warning("Cache deletion failed: %s", key)


cache_service = CacheService()
