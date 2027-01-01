import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { ReviewsService } from './reviews.service';
import { CreateReviewResponse, ReviewsListResponse } from '../models/review.model';

describe('ReviewsService', () => {
  let service: ReviewsService;
  let httpMock: HttpTestingController;

  const listResponse: ReviewsListResponse = {
    status: 'ok',
    meta: { total: 10, page: 1, limit: 5, totalPages: 2, hasNextPage: true, hasPrevPage: false },
    data: {
      items: [
        {
          id: 12,
          author_name: 'Анна Николаева',
          email: 'anna@example.com',
          message: 'Отличный магазин!',
          created_at: '2027-01-01T12:00:00.000Z',
        },
      ],
    },
  };

  const createResponse: CreateReviewResponse = {
    status: 'ok',
    meta: {},
    data: {
      review: {
        id: 13,
        author_name: 'Иван Петров',
        email: 'ivan@example.com',
        message: 'Спасибо за заказ!',
        created_at: '2027-01-01T13:00:00.000Z',
      },
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReviewsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('делает GET на /api/reviews с параметрами page и limit', () => {
    service.getReviews(2, 5).subscribe();

    const req = httpMock.expectOne('/api/reviews?page=2&limit=5');
    expect(req.request.method).toBe('GET');
    req.flush(listResponse);
  });

  it('возвращает items и meta из конверта', () => {
    let result: ReviewsListResponse | undefined;

    service.getReviews().subscribe((response) => {
      result = response;
    });

    httpMock.expectOne('/api/reviews?page=1&limit=5').flush(listResponse);

    expect(result?.data.items.length).toBe(1);
    expect(result?.data.items[0].author_name).toBe('Анна Николаева');
    expect(result?.meta.totalPages).toBe(2);
  });

  it('делает POST на /api/reviews с телом отзыва', () => {
    let result: CreateReviewResponse | undefined;

    service
      .createReview({ author_name: 'Иван Петров', email: 'ivan@example.com', message: 'Спасибо!' })
      .subscribe((response) => {
        result = response;
      });

    const req = httpMock.expectOne('/api/reviews');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      author_name: 'Иван Петров',
      email: 'ivan@example.com',
      message: 'Спасибо!',
    });
    req.flush(createResponse);

    expect(result?.data.review.id).toBe(13);
  });

  it('пробрасывает ошибку HTTP-запроса', () => {
    let errored = false;

    service.getReviews().subscribe({
      error: () => {
        errored = true;
      },
    });

    httpMock.expectOne('/api/reviews?page=1&limit=5').flush('boom', {
      status: 500,
      statusText: 'Internal Server Error',
    });

    expect(errored).toBe(true);
  });
});
