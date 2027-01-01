import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { Guestbook } from './guestbook';
import { ReviewsListResponse } from '../../models/review.model';

describe('Guestbook', () => {
  let fixture: ComponentFixture<Guestbook>;
  let httpMock: HttpTestingController;

  const page1: ReviewsListResponse = {
    status: 'ok',
    meta: { total: 10, page: 1, limit: 5, totalPages: 2, hasNextPage: true, hasPrevPage: false },
    data: {
      items: [
        {
          id: 12,
          author_name: 'Анна Николаева',
          email: 'anna@example.com',
          message: 'Отличный магазин!',
          created_at: '2026-12-12T17:05:00.000Z',
        },
        {
          id: 11,
          author_name: 'Сергей Лебедев',
          email: 'sergey@example.com',
          message: 'Всё пришло вовремя.',
          created_at: '2026-12-11T15:50:00.000Z',
        },
      ],
    },
  };

  const page2: ReviewsListResponse = {
    status: 'ok',
    meta: { total: 10, page: 2, limit: 5, totalPages: 2, hasNextPage: false, hasPrevPage: true },
    data: {
      items: [
        {
          id: 5,
          author_name: 'Елена Кузнецова',
          email: 'elena@example.com',
          message: 'Хорошая поддержка.',
          created_at: '2026-12-05T10:20:00.000Z',
        },
      ],
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Guestbook],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function create(): void {
    fixture = TestBed.createComponent(Guestbook);
    fixture.detectChanges();
  }

  async function flushList(
    response: ReviewsListResponse,
    url = '/api/reviews?page=1&limit=5',
  ): Promise<void> {
    httpMock.expectOne(url).flush(response);
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('создаётся и показывает индикатор загрузки', () => {
    create();
    expect(fixture.nativeElement.textContent).toContain('Загрузка');
    httpMock.expectOne('/api/reviews?page=1&limit=5').flush(page1);
  });

  it('рендерит карточки отзывов после загрузки', async () => {
    create();
    await flushList(page1);

    const cards = fixture.nativeElement.querySelectorAll('.review-card');
    expect(cards.length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Анна Николаева');
    expect(fixture.nativeElement.textContent).toContain('Сергей Лебедев');
  });

  it('формирует mailto-ссылки на email авторов', async () => {
    create();
    await flushList(page1);

    const links: NodeListOf<HTMLAnchorElement> =
      fixture.nativeElement.querySelectorAll('.review-email');
    expect(links.length).toBe(2);
    expect(links[0].getAttribute('href')).toBe('mailto:anna@example.com');
    expect(links[1].getAttribute('href')).toBe('mailto:sergey@example.com');
  });

  it('показывает пустое состояние при отсутствии отзывов', async () => {
    create();
    await flushList({
      status: 'ok',
      meta: { total: 0, page: 1, limit: 5, totalPages: 0, hasNextPage: false, hasPrevPage: false },
      data: { items: [] },
    });

    expect(fixture.nativeElement.textContent).toContain('Отзывов пока нет');
    expect(fixture.nativeElement.querySelectorAll('.review-card').length).toBe(0);
  });

  it('показывает состояние ошибки и позволяет повторить запрос', async () => {
    create();
    httpMock
      .expectOne('/api/reviews?page=1&limit=5')
      .flush('boom', { status: 500, statusText: 'Internal Server Error' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Не удалось загрузить');

    const retry: HTMLButtonElement = fixture.nativeElement.querySelector('.retry-button');
    expect(retry).toBeTruthy();
    retry.click();
    fixture.detectChanges();

    await flushList(page1);
    expect(fixture.nativeElement.querySelectorAll('.review-card').length).toBe(2);
  });

  it('переключает страницы пагинации', async () => {
    create();
    await flushList(page1);

    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.page-button');
    expect(buttons.length).toBe(2);
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[1].disabled).toBe(false);

    buttons[1].click();
    fixture.detectChanges();
    await flushList(page2, '/api/reviews?page=2&limit=5');

    expect(fixture.nativeElement.textContent).toContain('Страница 2 из 2');
    const buttonsAfter: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.page-button');
    expect(buttonsAfter[0].disabled).toBe(false);
    expect(buttonsAfter[1].disabled).toBe(true);
  });
});
