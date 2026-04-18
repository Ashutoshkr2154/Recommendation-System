from uuid import UUID
from datetime import datetime
from pydantic import BaseModel


class ReviewResponse(BaseModel):
    id: UUID
    laptop_id: UUID
    reviewer_name: str
    rating: float
    title: str
    content: str
    pros: str | None = None
    cons: str | None = None
    verified_purchase: bool = False
    helpful_votes: int = 0
    created_at: datetime

    model_config = {"from_attributes": True}
