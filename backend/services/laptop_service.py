from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from backend.repositories.laptop_repository import LaptopRepository
from backend.repositories.review_repository import ReviewRepository
from backend.schemas.laptop import LaptopFilter, LaptopListResponse, LaptopSummary, LaptopResponse
from backend.schemas.review import ReviewResponse


class LaptopService:
    def __init__(self, session: AsyncSession):
        self.laptop_repo = LaptopRepository(session)
        self.review_repo = ReviewRepository(session)

    async def get_laptop(self, laptop_id: UUID) -> LaptopResponse | None:
        laptop = await self.laptop_repo.get_by_id(laptop_id)
        if not laptop:
            return None
        return LaptopResponse.model_validate(laptop)

    async def list_laptops(
        self,
        filters: LaptopFilter | None = None,
        page: int = 1,
        page_size: int = 20,
    ) -> LaptopListResponse:
        laptops, total = await self.laptop_repo.get_many(filters, page, page_size)
        return LaptopListResponse(
            items=[LaptopSummary.model_validate(l) for l in laptops],
            total=total,
            page=page,
            page_size=page_size,
        )

    async def get_reviews(self, laptop_id: UUID) -> list[ReviewResponse]:
        reviews = await self.review_repo.get_by_laptop_id(laptop_id)
        return [ReviewResponse.model_validate(r) for r in reviews]

    async def get_categories(self) -> list[str]:
        return await self.laptop_repo.get_categories()

    async def get_brands(self) -> list[str]:
        return await self.laptop_repo.get_brands()
