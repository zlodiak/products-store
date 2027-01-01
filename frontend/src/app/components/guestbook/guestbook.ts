import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

import { ReviewsService } from '../../services/reviews.service';
import { Review, ReviewsMeta } from '../../models/review.model';

@Component({
  imports: [DatePipe],
  selector: 'app-guestbook',
  styleUrl: './guestbook.scss',
  templateUrl: './guestbook.html',
})
export class Guestbook implements OnInit {
  private reviewsService = inject(ReviewsService);

  readonly limit = 5;

  reviews = signal<Review[]>([]);
  meta = signal<ReviewsMeta>({
    total: 0,
    page: 1,
    limit: 5,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });
  page = signal(1);
  loading = signal(false);
  error = signal(false);

  ngOnInit(): void {
    this.load(1);
  }

  load(page: number): void {
    if (page < 1) {
      return;
    }

    this.loading.set(true);
    this.error.set(false);

    this.reviewsService.getReviews(page, this.limit).subscribe({
      next: (response) => {
        this.reviews.set(response.data.items);
        this.meta.set(response.meta);
        this.page.set(response.meta.page);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
