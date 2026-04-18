from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from backend.core.database import get_db
from backend.schemas.laptop import LaptopFilter, LaptopListResponse, LaptopResponse
from backend.schemas.review import ReviewResponse
from backend.services.laptop_service import LaptopService

router = APIRouter(prefix="/laptops", tags=["laptops"])


@router.get("", response_model=LaptopListResponse)
async def list_laptops(
    brand: str | None = None,
    category: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    min_ram: int | None = None,
    processor_brand: str | None = None,
    min_rating: float | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    filters = LaptopFilter(
        brand=brand,
        category=category,
        min_price=min_price,
        max_price=max_price,
        min_ram=min_ram,
        processor_brand=processor_brand,
        min_rating=min_rating,
    )
    service = LaptopService(db)
    return await service.list_laptops(filters, page, page_size)


@router.get("/categories", response_model=list[str])
async def list_categories(db: AsyncSession = Depends(get_db)):
    service = LaptopService(db)
    return await service.get_categories()


@router.get("/brands", response_model=list[str])
async def list_brands(db: AsyncSession = Depends(get_db)):
    service = LaptopService(db)
    return await service.get_brands()


@router.get("/{laptop_id}", response_model=LaptopResponse)
async def get_laptop(laptop_id: UUID, db: AsyncSession = Depends(get_db)):
    service = LaptopService(db)
    laptop = await service.get_laptop(laptop_id)
    if not laptop:
        raise HTTPException(status_code=404, detail="Laptop not found")
    return laptop


@router.get("/{laptop_id}/reviews", response_model=list[ReviewResponse])
async def get_reviews(laptop_id: UUID, db: AsyncSession = Depends(get_db)):
    service = LaptopService(db)
    return await service.get_reviews(laptop_id)
