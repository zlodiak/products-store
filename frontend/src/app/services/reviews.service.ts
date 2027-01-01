import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateReviewRequest,
  CreateReviewResponse,
  ReviewsListResponse,
} from '../models/review.model';

@Injectable({
  providedIn: 'root',
})
export class ReviewsService {
  private http = inject(HttpClient);
  private apiUrl = '/api/reviews';

  getReviews(page = 1, limit = 5): Observable<ReviewsListResponse> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<ReviewsListResponse>(this.apiUrl, { params });
  }

  createReview(payload: CreateReviewRequest): Observable<CreateReviewResponse> {
    return this.http.post<CreateReviewResponse>(this.apiUrl, payload);
  }
}
