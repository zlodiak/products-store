export interface Review {
  id: number;
  author_name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface ReviewsMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ReviewsListResponse {
  status: string;
  meta: ReviewsMeta;
  data: { items: Review[] };
}

export interface CreateReviewRequest {
  author_name: string;
  email: string;
  message: string;
}

export interface CreateReviewResponse {
  status: string;
  meta: Record<string, never>;
  data: { review: Review };
}
