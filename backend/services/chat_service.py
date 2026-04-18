from sqlalchemy.ext.asyncio import AsyncSession

from backend.ai.agent import RecommendationAgent
from backend.schemas.chat import ChatRequest, ChatResponse


class ChatService:
    def __init__(self, session: AsyncSession):
        self.agent = RecommendationAgent(session)

    async def handle_message(self, request: ChatRequest) -> ChatResponse:
        return await self.agent.chat(
            user_message=request.message,
            history=request.history or [],
            conversation_id=request.conversation_id,
        )
