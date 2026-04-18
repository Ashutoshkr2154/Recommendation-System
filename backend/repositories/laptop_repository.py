from uuid import UUID

from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from backend.models.laptop import Laptop
from backend.models.embedding import LaptopEmbedding
from backend.schemas.laptop import LaptopFilter


class LaptopRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(self, laptop_id: UUID) -> Laptop | None:
        stmt = (
            select(Laptop)
            .where(Laptop.id == laptop_id)
            .options(selectinload(Laptop.reviews))
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_many(
        self,
        filters: LaptopFilter | None = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[Laptop], int]:
        conditions = []
        if filters:
            if filters.brand:
                conditions.append(Laptop.brand.ilike(f"%{filters.brand}%"))
            if filters.category:
                conditions.append(Laptop.category.ilike(f"%{filters.category}%"))
            if filters.min_price is not None:
                conditions.append(Laptop.price >= filters.min_price)
            if filters.max_price is not None:
                conditions.append(Laptop.price <= filters.max_price)
            if filters.min_ram is not None:
                conditions.append(Laptop.ram_gb >= filters.min_ram)
            if filters.processor_brand:
                conditions.append(Laptop.processor_brand.ilike(f"%{filters.processor_brand}%"))
            if filters.min_rating is not None:
                conditions.append(Laptop.rating >= filters.min_rating)

        where_clause = and_(*conditions) if conditions else True

        count_stmt = select(func.count()).select_from(Laptop).where(where_clause)
        count_result = await self.session.execute(count_stmt)
        total = count_result.scalar_one()

        stmt = (
            select(Laptop)
            .where(where_clause)
            .order_by(Laptop.rating.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        result = await self.session.execute(stmt)
        laptops = list(result.scalars().all())

        return laptops, total

    async def get_by_ids(self, laptop_ids: list[UUID]) -> list[Laptop]:
        if not laptop_ids:
            return []
        stmt = select(Laptop).where(Laptop.id.in_(laptop_ids))
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def semantic_search(
        self,
        query_embedding: list[float],
        top_k: int = 10,
        filters: LaptopFilter | None = None,
    ) -> list[tuple[Laptop, float]]:
        """Vector similarity search over laptop embeddings, returning laptops with distance scores."""
        distance = LaptopEmbedding.embedding.cosine_distance(query_embedding).label("distance")

        stmt = (
            select(Laptop, distance)
            .join(LaptopEmbedding, LaptopEmbedding.laptop_id == Laptop.id)
            .order_by(distance)
            .limit(top_k)
        )

        if filters:
            conditions = []
            if filters.brand:
                conditions.append(Laptop.brand.ilike(f"%{filters.brand}%"))
            if filters.category:
                conditions.append(Laptop.category.ilike(f"%{filters.category}%"))
            if filters.min_price is not None:
                conditions.append(Laptop.price >= filters.min_price)
            if filters.max_price is not None:
                conditions.append(Laptop.price <= filters.max_price)
            if filters.min_ram is not None:
                conditions.append(Laptop.ram_gb >= filters.min_ram)
            if filters.processor_brand:
                conditions.append(Laptop.processor_brand.ilike(f"%{filters.processor_brand}%"))
            if filters.min_rating is not None:
                conditions.append(Laptop.rating >= filters.min_rating)
            if conditions:
                stmt = stmt.where(and_(*conditions))

        result = await self.session.execute(stmt)
        return [(row[0], row[1]) for row in result.all()]

    async def get_categories(self) -> list[str]:
        stmt = select(Laptop.category).distinct().order_by(Laptop.category)
        result = await self.session.execute(stmt)
        return [row[0] for row in result.all()]

    async def get_brands(self) -> list[str]:
        stmt = select(Laptop.brand).distinct().order_by(Laptop.brand)
        result = await self.session.execute(stmt)
        return [row[0] for row in result.all()]
