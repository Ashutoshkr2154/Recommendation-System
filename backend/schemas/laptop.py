from uuid import UUID
from datetime import datetime
from pydantic import BaseModel


class LaptopBase(BaseModel):
    brand: str
    model_name: str
    category: str
    processor: str
    processor_brand: str
    ram_gb: int
    ram_type: str
    storage_gb: int
    storage_type: str
    display_size: float
    display_resolution: str
    display_type: str
    refresh_rate: int
    gpu: str
    gpu_vram_gb: int | None = None
    operating_system: str
    weight_kg: float
    battery_whr: float | None = None
    battery_life_hours: float | None = None
    price: float
    original_price: float | None = None
    in_stock: bool = True
    rating: float = 0.0
    review_count: int = 0
    image_url: str | None = None
    description: str
    key_features: list[str] = []
    ports: list[str] = []
    use_case_tags: list[str] = []
    color: str = "Silver"
    year: int = 2025


class LaptopResponse(LaptopBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class LaptopSummary(BaseModel):
    id: UUID
    brand: str
    model_name: str
    category: str
    processor: str
    ram_gb: int
    storage_gb: int
    storage_type: str
    display_size: float
    gpu: str
    price: float
    original_price: float | None = None
    rating: float
    review_count: int
    image_url: str | None = None
    use_case_tags: list[str] = []

    model_config = {"from_attributes": True}


class LaptopListResponse(BaseModel):
    items: list[LaptopSummary]
    total: int
    page: int
    page_size: int


class LaptopFilter(BaseModel):
    brand: str | None = None
    category: str | None = None
    min_price: float | None = None
    max_price: float | None = None
    min_ram: int | None = None
    processor_brand: str | None = None
    min_rating: float | None = None
    use_case: str | None = None
