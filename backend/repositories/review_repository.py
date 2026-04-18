from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.models.review import LaptopReview


class ReviewRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_laptop_id(self, laptop_id: UUID) -> list[LaptopReview]:
        stmt = (
            select(LaptopReview)
            .where(LaptopReview.laptop_id == laptop_id)
            .order_by(LaptopReview.helpful_votes.desc())
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())
