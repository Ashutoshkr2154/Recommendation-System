export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface LaptopCard {
  id: string;
  brand: string;
  model_name: string;
  price: number;
  original_price?: number | null;
  rating: number;
  review_count: number;
  processor: string;
  ram_gb: number;
  storage_gb: number;
  storage_type: string;
  gpu: string;
  display_size: number;
  image_url?: string | null;
  category: string;
  use_case_tags: string[];
}

export interface LaptopDetail {
  id: string;
  brand: string;
  model_name: string;
  category: string;
  processor: string;
  processor_brand: string;
  ram_gb: number;
  ram_type: string;
  storage_gb: number;
  storage_type: string;
  display_size: number;
  display_resolution: string;
  display_type: string;
  refresh_rate: number;
  gpu: string;
  gpu_vram_gb: number | null;
  operating_system: string;
  weight_kg: number;
  battery_whr: number | null;
  battery_life_hours: number | null;
  price: number;
  original_price: number | null;
  in_stock: boolean;
  rating: number;
  review_count: number;
  image_url: string | null;
  description: string;
  key_features: string[];
  ports: string[];
  use_case_tags: string[];
  color: string;
  year: number;
}

export interface LaptopReview {
  id: string;
  laptop_id: string;
  reviewer_name: string;
  rating: number;
  title: string;
  content: string;
  pros: string | null;
  cons: string | null;
  verified_purchase: boolean;
  helpful_votes: number;
  created_at: string;
}

export interface LaptopListResponse {
  items: LaptopCard[];
  total: number;
  page: number;
  page_size: number;
}

export interface ComparisonData {
  laptops: LaptopCard[];
}

export interface ChatResponse {
  message: string;
  conversation_id: string;
  laptops: LaptopCard[];
  comparison: ComparisonData | null;
}

export interface UIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  laptops?: LaptopCard[];
  comparison?: ComparisonData | null;
  isLoading?: boolean;
}
