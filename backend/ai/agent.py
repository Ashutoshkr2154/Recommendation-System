"""
Recommendation Agent: orchestrates OpenAI function-calling with tool execution.
"""

import json
import re
import uuid

import structlog
from openai import AsyncOpenAI
from sqlalchemy.ext.asyncio import AsyncSession

from backend.ai.prompts.system_prompts import RECOMMENDATION_AGENT_SYSTEM_PROMPT
from backend.ai.tools.definitions import TOOL_DEFINITIONS
from backend.ai.tools.executor import ToolExecutor
from backend.core.config import get_settings
from backend.schemas.chat import ChatMessage, ChatResponse, LaptopCard, ComparisonData

logger = structlog.get_logger()
settings = get_settings()

MAX_TOOL_ROUNDS = 5


class RecommendationAgent:
    def __init__(self, session: AsyncSession):
        self.client = AsyncOpenAI(api_key=settings.openai_api_key)
        self.tool_executor = ToolExecutor(session)
        self.model = settings.openai_chat_model

    async def chat(
        self,
        user_message: str,
        history: list[ChatMessage] | None = None,
        conversation_id: str | None = None,
    ) -> ChatResponse:
        if not conversation_id:
            conversation_id = str(uuid.uuid4())

        messages = [{"role": "system", "content": RECOMMENDATION_AGENT_SYSTEM_PROMPT}]

        if history:
            for msg in history:
                messages.append({"role": msg.role, "content": msg.content})

        messages.append({"role": "user", "content": user_message})

        for _round in range(MAX_TOOL_ROUNDS):
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                tools=TOOL_DEFINITIONS,
                tool_choice="auto",
                temperature=0.3,
            )

            choice = response.choices[0]

            if choice.finish_reason == "tool_calls":
                assistant_msg = choice.message
                messages.append(assistant_msg.model_dump())

                for tool_call in assistant_msg.tool_calls:
                    fn_name = tool_call.function.name
                    fn_args = json.loads(tool_call.function.arguments)

                    result = await self.tool_executor.execute(fn_name, fn_args)

                    messages.append({
                        "role": "tool",
                        "tool_call_id": tool_call.id,
                        "content": result,
                    })

                logger.info(
                    "agent_tool_round",
                    round=_round + 1,
                    tools=[tc.function.name for tc in assistant_msg.tool_calls],
                )
                continue

            assistant_content = choice.message.content or ""
            laptops, comparison = self._parse_structured_output(assistant_content)

            return ChatResponse(
                message=assistant_content,
                conversation_id=conversation_id,
                laptops=laptops,
                comparison=comparison,
            )

        final_content = "I've done extensive research but couldn't narrow down the results. Could you provide more specific requirements?"
        return ChatResponse(
            message=final_content,
            conversation_id=conversation_id,
        )

    def _parse_structured_output(
        self, content: str
    ) -> tuple[list[LaptopCard], ComparisonData | None]:
        """Extract structured laptop/comparison JSON from the agent's response."""
        laptops = []
        comparison = None

        laptop_matches = re.findall(r"```laptops\s*\n(.*?)\n```", content, re.DOTALL)
        for match in laptop_matches:
            try:
                data = json.loads(match)
                if isinstance(data, list):
                    for item in data:
                        laptops.append(LaptopCard(**item))
            except (json.JSONDecodeError, Exception) as e:
                logger.warning("laptop_parse_failed", error=str(e))

        comparison_matches = re.findall(r"```comparison\s*\n(.*?)\n```", content, re.DOTALL)
        for match in comparison_matches:
            try:
                data = json.loads(match)
                if isinstance(data, list):
                    cards = [LaptopCard(**item) for item in data]
                    comparison = ComparisonData(laptops=cards)
            except (json.JSONDecodeError, Exception) as e:
                logger.warning("comparison_parse_failed", error=str(e))

        return laptops, comparison
