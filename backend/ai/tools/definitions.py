"""
OpenAI function-calling tool definitions for the recommendation agent.
"""

TOOL_DEFINITIONS = [
    {
        "type": "function",
        "function": {
            "name": "search_laptops",
            "description": (
                "Semantic search over the laptop database. Use a natural-language query "
                "describing what the user wants (e.g. 'lightweight laptop for programming under $1500'). "
                "Optionally apply structured filters for brand, category, price range, RAM, etc."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "Natural-language description of what the user is looking for.",
                    },
                    "brand": {
                        "type": "string",
                        "description": "Filter by brand name (e.g. 'Apple', 'Dell', 'Lenovo').",
                    },
                    "category": {
                        "type": "string",
                        "description": "Filter by category: Ultrabook, Gaming, Professional, Business, Budget, Workstation.",
                    },
                    "min_price": {"type": "number", "description": "Minimum price in USD."},
                    "max_price": {"type": "number", "description": "Maximum price in USD."},
                    "min_ram": {"type": "integer", "description": "Minimum RAM in GB."},
                    "processor_brand": {
                        "type": "string",
                        "description": "Filter by processor brand: Intel, AMD, Apple, Qualcomm.",
                    },
                    "top_k": {
                        "type": "integer",
                        "description": "Number of results to return (default 5, max 10).",
                        "default": 5,
                    },
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_laptop_details",
            "description": "Get full details and customer reviews for a specific laptop by its ID.",
            "parameters": {
                "type": "object",
                "properties": {
                    "laptop_id": {
                        "type": "string",
                        "description": "The UUID of the laptop.",
                    },
                },
                "required": ["laptop_id"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "compare_laptops",
            "description": "Compare two or more laptops side-by-side. Provide 2-4 laptop IDs.",
            "parameters": {
                "type": "object",
                "properties": {
                    "laptop_ids": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "List of laptop UUIDs to compare (2-4 IDs).",
                        "minItems": 2,
                        "maxItems": 4,
                    },
                },
                "required": ["laptop_ids"],
            },
        },
    },
]
