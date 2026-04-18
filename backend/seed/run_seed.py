"""
Seed script: populates the database with laptop data, reviews, and vector embeddings.
Run with: python -m backend.seed.run_seed
"""

import asyncio
import random
import sys
from pathlib import Path

import structlog

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from backend.core.config import get_settings
from backend.core.database import engine, async_session_factory, Base
from backend.models.laptop import Laptop
from backend.models.review import LaptopReview
from backend.models.embedding import LaptopEmbedding
from backend.seed.laptop_data import LAPTOPS
from backend.seed.review_data import REVIEW_POOL, REVIEWER_NAMES

logger = structlog.get_logger()
settings = get_settings()


async def create_tables():
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    logger.info("database_tables_created")


async def seed_laptops(session: AsyncSession) -> list[Laptop]:
    laptops = []
    for data in LAPTOPS:
        laptop = Laptop(**data)
        session.add(laptop)
        laptops.append(laptop)
    await session.flush()
    logger.info("laptops_seeded", count=len(laptops))
    return laptops


async def seed_reviews(session: AsyncSession, laptops: list[Laptop]):
    total = 0
    for laptop in laptops:
        pool = REVIEW_POOL.get(laptop.category, REVIEW_POOL["Budget"])
        num_reviews = random.randint(3, min(5, len(pool)))
        selected = random.sample(pool, num_reviews)

        for review_template in selected:
            reviewer = random.choice(REVIEWER_NAMES)
            review = LaptopReview(
                laptop_id=laptop.id,
                reviewer_name=reviewer,
                rating=review_template["rating"],
                title=review_template["title"],
                content=review_template["content"],
                pros=review_template.get("pros"),
                cons=review_template.get("cons"),
                verified_purchase=random.random() > 0.3,
                helpful_votes=review_template.get("helpful_votes", 0),
            )
            session.add(review)
            total += 1

    await session.flush()
    logger.info("reviews_seeded", count=total)


async def seed_embeddings(session: AsyncSession, laptops: list[Laptop]):
    """Generate and store embeddings for each laptop's search text."""
    from openai import AsyncOpenAI

    if not settings.openai_api_key:
        logger.warning("openai_api_key_missing", msg="Skipping embedding generation. Set OPENAI_API_KEY to enable.")
        return

    client = AsyncOpenAI(api_key=settings.openai_api_key)
    batch_size = 20
    total = 0

    for i in range(0, len(laptops), batch_size):
        batch = laptops[i : i + batch_size]
        texts = [laptop.to_search_text() for laptop in batch]

        response = await client.embeddings.create(
            model=settings.openai_embedding_model,
            input=texts,
        )

        for j, embedding_data in enumerate(response.data):
            laptop = batch[j]
            emb = LaptopEmbedding(
                laptop_id=laptop.id,
                content_type="full_profile",
                content=texts[j],
                embedding=embedding_data.embedding,
            )
            session.add(emb)
            total += 1

        logger.info("embeddings_batch_created", batch=i // batch_size + 1, count=len(batch))

    await session.flush()
    logger.info("embeddings_seeded", count=total)


async def main():
    logger.info("seed_started")

    await create_tables()

    async with async_session_factory() as session:
        async with session.begin():
            laptops = await seed_laptops(session)
            await seed_reviews(session, laptops)
            await seed_embeddings(session, laptops)

    logger.info("seed_completed")


if __name__ == "__main__":
    asyncio.run(main())
