# LaptopAdvisor — AI-Powered Laptop Recommendation System

An intelligent laptop recommendation engine with a RAG-based agentic chat interface. Users can ask for recommendations, compare laptops side-by-side, and get personalized advice — just like talking to an expert at a store.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Frontend                      │
│         Chat UI · Laptop Cards · Comparison Table        │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP / JSON
┌──────────────────────────▼──────────────────────────────┐
│                    FastAPI Backend                        │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐ │
│  │ REST API │  │  Chat Route  │  │  Laptop Routes     │ │
│  └────┬─────┘  └──────┬───────┘  └────────┬───────────┘ │
│       │               │                    │             │
│  ┌────▼───────────────▼────────────────────▼───────────┐ │
│  │              Service Layer                           │ │
│  │  ChatService · LaptopService                        │ │
│  └────────────────────┬────────────────────────────────┘ │
│                       │                                  │
│  ┌────────────────────▼────────────────────────────────┐ │
│  │          AI / Agent Layer                            │ │
│  │  RecommendationAgent (OpenAI function-calling)      │ │
│  │  ┌─────────────────────────────────────────────┐    │ │
│  │  │ Tools: search_laptops · compare_laptops     │    │ │
│  │  │        get_laptop_details                    │    │ │
│  │  └─────────────────────────────────────────────┘    │ │
│  │  EmbeddingService (text-embedding-3-small)          │ │
│  └────────────────────┬────────────────────────────────┘ │
│                       │                                  │
│  ┌────────────────────▼────────────────────────────────┐ │
│  │          Repository Layer                            │ │
│  │  LaptopRepository · ReviewRepository                │ │
│  │  (SQLAlchemy + pgvector semantic search)             │ │
│  └────────────────────┬────────────────────────────────┘ │
└───────────────────────┼──────────────────────────────────┘
                        │
          ┌─────────────▼──────────────┐
          │    PostgreSQL + pgvector    │
          │    50+ laptops · reviews    │
          │    vector embeddings        │
          └────────────────────────────┘
```

## Tech Stack

| Layer     | Technology                                           |
|-----------|------------------------------------------------------|
| Frontend  | Next.js 15, React 19, TypeScript, Tailwind CSS 4     |
| Backend   | FastAPI, SQLAlchemy (async), Pydantic                |
| Database  | PostgreSQL 16 + pgvector                             |
| Cache     | Redis 7                                              |
| AI/LLM    | OpenAI GPT-4o-mini (chat) + text-embedding-3-small   |
| Infra     | Docker Compose                                       |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Python 3.11+
- Node.js 18+
- An OpenAI API key

### 1. Clone and configure

```bash
cd genairecom
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
```

### 2. Start infrastructure

```bash
docker compose up -d
```

This starts PostgreSQL (with pgvector) on port 5432 and Redis on port 6379.

### 3. Set up the backend

```bash
cd backend
pip install -r requirements.txt
```

### 4. Seed the database

```bash
# From the project root
python -m backend.seed.run_seed
```

This creates tables, inserts 50+ laptops with reviews, and generates vector embeddings.

### 5. Start the backend

```bash
uvicorn backend.main:app --reload --port 8000
```

API docs available at http://localhost:8000/docs

### 6. Set up and start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 to start chatting.

## API Endpoints

| Method | Endpoint                          | Description                    |
|--------|-----------------------------------|--------------------------------|
| POST   | `/api/v1/chat`                    | Chat with the AI advisor       |
| GET    | `/api/v1/laptops`                 | List laptops with filters      |
| GET    | `/api/v1/laptops/{id}`            | Get laptop details             |
| GET    | `/api/v1/laptops/{id}/reviews`    | Get reviews for a laptop       |
| GET    | `/api/v1/laptops/categories`      | List all categories            |
| GET    | `/api/v1/laptops/brands`          | List all brands                |
| GET    | `/api/v1/health`                  | Health check                   |

## Seed Data

The database is pre-loaded with **50 laptops** across:

- **Brands**: Apple, Dell, HP, Lenovo, ASUS, Acer, MSI, Razer, Samsung, Microsoft, Framework, LG
- **Categories**: Ultrabook, Gaming, Professional, Business, Budget, Workstation
- **Price range**: $279 – $3,999
- **Each laptop** has realistic specs, descriptions, key features, port lists, and 3-5 reviews

## Chat Features

- **Semantic search**: Ask in natural language ("lightweight laptop for coding") and the AI finds the best matches using vector similarity
- **Filtered search**: Narrow by brand, category, price, RAM, processor
- **Comparisons**: "Compare the MacBook Pro 14 vs ThinkPad X1 Carbon" renders a side-by-side table
- **Recommendations**: Get personalized picks with explanations of trade-offs
- **Conversation memory**: Multi-turn conversations with context

## Project Structure

```
genairecom/
├── backend/
│   ├── ai/                  # Agent, tools, embeddings, prompts
│   ├── api/routes/          # FastAPI route handlers
│   ├── core/                # Config, database engine
│   ├── models/              # SQLAlchemy ORM models
│   ├── repositories/        # Data access layer
│   ├── schemas/             # Pydantic request/response models
│   ├── seed/                # Database seeding scripts + data
│   ├── services/            # Business logic layer
│   ├── main.py              # FastAPI application
│   └── requirements.txt
├── frontend/
│   ├── app/                 # Next.js app router
│   ├── components/          # React components
│   ├── lib/                 # API client
│   ├── types/               # TypeScript types
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```
