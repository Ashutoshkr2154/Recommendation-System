import type {
  ChatMessage,
  ChatResponse,
  LaptopListResponse,
  LaptopDetail,
  LaptopReview,
} from "@/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function sendChatMessage(
  message: string,
  history: ChatMessage[],
  conversationId: string | null
): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      history,
      conversation_id: conversationId,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Chat request failed: ${res.status} — ${errorText}`);
  }

  return res.json();
}

export async function fetchLaptops(params: {
  page?: number;
  page_size?: number;
  brand?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  min_rating?: number;
}): Promise<LaptopListResponse> {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });

  const res = await fetch(`${API_BASE}/laptops?${searchParams.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch laptops");
  return res.json();
}

export async function fetchLaptopDetail(id: string): Promise<LaptopDetail> {
  const res = await fetch(`${API_BASE}/laptops/${id}`);
  if (!res.ok) throw new Error("Failed to fetch laptop details");
  return res.json();
}

export async function fetchLaptopReviews(id: string): Promise<LaptopReview[]> {
  const res = await fetch(`${API_BASE}/laptops/${id}/reviews`);
  if (!res.ok) throw new Error("Failed to fetch reviews");
  return res.json();
}

export async function fetchBrands(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/laptops/brands`);
  if (!res.ok) throw new Error("Failed to fetch brands");
  return res.json();
}

export async function fetchCategories(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/laptops/categories`);
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}
