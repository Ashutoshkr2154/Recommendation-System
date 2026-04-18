from pydantic import BaseModel


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None
    history: list[ChatMessage] = []


class LaptopCard(BaseModel):
    """Structured laptop data to render in the chat UI."""
    id: str
    brand: str
    model_name: str
    price: float
    original_price: float | None = None
    rating: float
    review_count: int
    processor: str
    ram_gb: int
    storage_gb: int
    storage_type: str
    gpu: str
    display_size: float
    image_url: str | None = None
    category: str
    use_case_tags: list[str] = []


class ComparisonData(BaseModel):
    laptops: list[LaptopCard]


class ChatResponse(BaseModel):
    message: str
    conversation_id: str
    laptops: list[LaptopCard] = []
    comparison: ComparisonData | None = None
