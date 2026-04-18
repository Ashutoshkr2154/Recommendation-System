import uuid
from datetime import datetime

from sqlalchemy import String, Float, Integer, Text, DateTime, JSON, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.core.database import Base


class Laptop(Base):
    __tablename__ = "laptops"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    brand: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    model_name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False, index=True)

    processor: Mapped[str] = mapped_column(String(200), nullable=False)
    processor_brand: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    ram_gb: Mapped[int] = mapped_column(Integer, nullable=False)
    ram_type: Mapped[str] = mapped_column(String(50), nullable=False)
    storage_gb: Mapped[int] = mapped_column(Integer, nullable=False)
    storage_type: Mapped[str] = mapped_column(String(50), nullable=False)

    display_size: Mapped[float] = mapped_column(Float, nullable=False)
    display_resolution: Mapped[str] = mapped_column(String(50), nullable=False)
    display_type: Mapped[str] = mapped_column(String(100), nullable=False)
    refresh_rate: Mapped[int] = mapped_column(Integer, default=60)

    gpu: Mapped[str] = mapped_column(String(200), nullable=False)
    gpu_vram_gb: Mapped[int | None] = mapped_column(Integer, nullable=True)

    operating_system: Mapped[str] = mapped_column(String(100), nullable=False)
    weight_kg: Mapped[float] = mapped_column(Float, nullable=False)
    battery_whr: Mapped[float | None] = mapped_column(Float, nullable=True)
    battery_life_hours: Mapped[float | None] = mapped_column(Float, nullable=True)

    price: Mapped[float] = mapped_column(Float, nullable=False, index=True)
    original_price: Mapped[float | None] = mapped_column(Float, nullable=True)
    in_stock: Mapped[bool] = mapped_column(default=True)

    rating: Mapped[float] = mapped_column(Float, default=0.0)
    review_count: Mapped[int] = mapped_column(Integer, default=0)

    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    key_features: Mapped[dict] = mapped_column(JSON, default=list)
    ports: Mapped[dict] = mapped_column(JSON, default=list)
    use_case_tags: Mapped[dict] = mapped_column(JSON, default=list)

    color: Mapped[str] = mapped_column(String(50), default="Silver")
    year: Mapped[int] = mapped_column(Integer, default=2025)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    reviews: Mapped[list["LaptopReview"]] = relationship(
        "LaptopReview", back_populates="laptop", cascade="all, delete-orphan"
    )
    embeddings: Mapped[list["LaptopEmbedding"]] = relationship(
        "LaptopEmbedding", back_populates="laptop", cascade="all, delete-orphan"
    )

    def to_search_text(self) -> str:
        """Build a rich text representation for embedding."""
        features = ", ".join(self.key_features) if isinstance(self.key_features, list) else ""
        tags = ", ".join(self.use_case_tags) if isinstance(self.use_case_tags, list) else ""
        ports_str = ", ".join(self.ports) if isinstance(self.ports, list) else ""

        return (
            f"{self.brand} {self.model_name} — {self.category} Laptop\n"
            f"Processor: {self.processor} | RAM: {self.ram_gb}GB {self.ram_type} | "
            f"Storage: {self.storage_gb}GB {self.storage_type}\n"
            f"Display: {self.display_size}\" {self.display_resolution} {self.display_type} "
            f"{self.refresh_rate}Hz\n"
            f"GPU: {self.gpu}"
            f"{f' ({self.gpu_vram_gb}GB VRAM)' if self.gpu_vram_gb else ''}\n"
            f"Weight: {self.weight_kg}kg | Battery: "
            f"{f'{self.battery_life_hours}h' if self.battery_life_hours else 'N/A'}\n"
            f"OS: {self.operating_system} | Price: ${self.price:.2f}\n"
            f"Rating: {self.rating}/5 ({self.review_count} reviews)\n"
            f"Key Features: {features}\n"
            f"Ports: {ports_str}\n"
            f"Best for: {tags}\n"
            f"Description: {self.description}"
        )
