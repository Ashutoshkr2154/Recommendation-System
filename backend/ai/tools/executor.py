"""
Tool executor: routes tool calls from the agent to the appropriate backend logic.
"""

import json
from uuid import UUID

import structlog
from sqlalchemy.ext.asyncio import AsyncSession

from backend.ai.embeddings.embedding_service import EmbeddingService
from backend.repositories.laptop_repository import LaptopRepository
from backend.repositories.review_repository import ReviewRepository
from backend.schemas.laptop import LaptopFilter

logger = structlog.get_logger()


class ToolExecutor:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.laptop_repo = LaptopRepository(session)
        self.review_repo = ReviewRepository(session)
        self.embedding_service = EmbeddingService()

    async def execute(self, tool_name: str, arguments: dict) -> str:
        logger.info("tool_execution", tool=tool_name, args=arguments)
        handler = getattr(self, f"_handle_{tool_name}", None)
        if not handler:
            return json.dumps({"error": f"Unknown tool: {tool_name}"})
        try:
            result = await handler(arguments)
            return result
        except Exception as e:
            logger.error("tool_execution_failed", tool=tool_name, error=str(e))
            return json.dumps({"error": f"Tool execution failed: {str(e)}"})

    async def _handle_search_laptops(self, args: dict) -> str:
        query = args["query"]
        top_k = min(args.get("top_k", 5), 10)

        filters = LaptopFilter(
            brand=args.get("brand"),
            category=args.get("category"),
            min_price=args.get("min_price"),
            max_price=args.get("max_price"),
            min_ram=args.get("min_ram"),
            processor_brand=args.get("processor_brand"),
        )

        query_embedding = await self.embedding_service.embed_text(query)
        results = await self.laptop_repo.semantic_search(query_embedding, top_k, filters)

        laptops_data = []
        for laptop, distance in results:
            similarity = 1 - distance
            laptops_data.append({
                "id": str(laptop.id),
                "brand": laptop.brand,
                "model_name": laptop.model_name,
                "category": laptop.category,
                "processor": laptop.processor,
                "ram_gb": laptop.ram_gb,
                "storage_gb": laptop.storage_gb,
                "storage_type": laptop.storage_type,
                "display_size": laptop.display_size,
                "display_resolution": laptop.display_resolution,
                "display_type": laptop.display_type,
                "gpu": laptop.gpu,
                "gpu_vram_gb": laptop.gpu_vram_gb,
                "price": laptop.price,
                "original_price": laptop.original_price,
                "rating": laptop.rating,
                "review_count": laptop.review_count,
                "weight_kg": laptop.weight_kg,
                "battery_life_hours": laptop.battery_life_hours,
                "image_url": laptop.image_url,
                "description": laptop.description,
                "key_features": laptop.key_features,
                "use_case_tags": laptop.use_case_tags,
                "similarity_score": round(similarity, 4),
            })

        return json.dumps({"results": laptops_data, "query": query, "count": len(laptops_data)})

    async def _handle_get_laptop_details(self, args: dict) -> str:
        laptop_id = UUID(args["laptop_id"])
        laptop = await self.laptop_repo.get_by_id(laptop_id)
        if not laptop:
            return json.dumps({"error": "Laptop not found"})

        reviews = await self.review_repo.get_by_laptop_id(laptop_id)
        reviews_data = [
            {
                "reviewer": r.reviewer_name,
                "rating": r.rating,
                "title": r.title,
                "content": r.content,
                "pros": r.pros,
                "cons": r.cons,
                "verified": r.verified_purchase,
                "helpful_votes": r.helpful_votes,
            }
            for r in reviews
        ]

        return json.dumps({
            "id": str(laptop.id),
            "brand": laptop.brand,
            "model_name": laptop.model_name,
            "category": laptop.category,
            "processor": laptop.processor,
            "ram_gb": laptop.ram_gb,
            "ram_type": laptop.ram_type,
            "storage_gb": laptop.storage_gb,
            "storage_type": laptop.storage_type,
            "display_size": laptop.display_size,
            "display_resolution": laptop.display_resolution,
            "display_type": laptop.display_type,
            "refresh_rate": laptop.refresh_rate,
            "gpu": laptop.gpu,
            "gpu_vram_gb": laptop.gpu_vram_gb,
            "operating_system": laptop.operating_system,
            "weight_kg": laptop.weight_kg,
            "battery_whr": laptop.battery_whr,
            "battery_life_hours": laptop.battery_life_hours,
            "price": laptop.price,
            "original_price": laptop.original_price,
            "rating": laptop.rating,
            "review_count": laptop.review_count,
            "image_url": laptop.image_url,
            "description": laptop.description,
            "key_features": laptop.key_features,
            "ports": laptop.ports,
            "use_case_tags": laptop.use_case_tags,
            "color": laptop.color,
            "year": laptop.year,
            "reviews": reviews_data,
        })

    async def _handle_compare_laptops(self, args: dict) -> str:
        laptop_ids = [UUID(lid) for lid in args["laptop_ids"]]
        laptops = await self.laptop_repo.get_by_ids(laptop_ids)

        if len(laptops) < 2:
            return json.dumps({"error": "Need at least 2 valid laptop IDs to compare"})

        comparison = []
        for laptop in laptops:
            comparison.append({
                "id": str(laptop.id),
                "brand": laptop.brand,
                "model_name": laptop.model_name,
                "category": laptop.category,
                "processor": laptop.processor,
                "ram_gb": laptop.ram_gb,
                "ram_type": laptop.ram_type,
                "storage_gb": laptop.storage_gb,
                "storage_type": laptop.storage_type,
                "display_size": laptop.display_size,
                "display_resolution": laptop.display_resolution,
                "display_type": laptop.display_type,
                "refresh_rate": laptop.refresh_rate,
                "gpu": laptop.gpu,
                "gpu_vram_gb": laptop.gpu_vram_gb,
                "operating_system": laptop.operating_system,
                "weight_kg": laptop.weight_kg,
                "battery_life_hours": laptop.battery_life_hours,
                "price": laptop.price,
                "original_price": laptop.original_price,
                "rating": laptop.rating,
                "review_count": laptop.review_count,
                "image_url": laptop.image_url,
                "key_features": laptop.key_features,
                "use_case_tags": laptop.use_case_tags,
            })

        return json.dumps({"comparison": comparison, "count": len(comparison)})
