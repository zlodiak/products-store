import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { GuestbookNew } from './guestbook-new';

describe('GuestbookNew', () => {
  let fixture: ComponentFixture<GuestbookNew>;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuestbookNew],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
  });

  function create(): GuestbookNew {
    fixture = TestBed.createComponent(GuestbookNew);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('не отправляет форму, если она невалидна', () => {
    const component = create();

    component.onSubmit();
    fixture.detectChanges();

    httpMock.expectNone('/api/reviews');
    expect(component.form.touched).toBe(true);
    expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBeGreaterThan(0);
  });

  it('отправляет POST и выполняет редирект после успеха', () => {
    vi.useFakeTimers();
    const navigateSpy = vi.spyOn(router, 'navigate');
    const component = create();

    component.form.setValue({
      author_name: 'Иван Петров',
      email: 'ivan@example.com',
      message: 'Отличный магазин, всё понравилось',
    });
    fixture.detectChanges();

    component.onSubmit();
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/reviews');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.author_name).toBe('Иван Петров');
    expect(req.request.body.email).toBe('ivan@example.com');
    req.flush({
      status: 'ok',
      meta: {},
      data: {
        review: {
          id: 1,
          author_name: 'Иван Петров',
          email: 'ivan@example.com',
          message: 'Отличный магазин, всё понравилось',
          created_at: '2027-01-01T13:00:00.000Z',
        },
      },
    });
    fixture.detectChanges();

    expect(component.success()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('успешно отправлен');

    vi.advanceTimersByTime(1500);
    expect(navigateSpy).toHaveBeenCalledWith(['/guestbook']);
  });

  it('показывает сообщение об ошибке сервера', () => {
    const component = create();

    component.form.setValue({
      author_name: 'Иван Петров',
      email: 'ivan@example.com',
      message: 'Отличный магазин',
    });
    component.onSubmit();
    fixture.detectChanges();

    httpMock
      .expectOne('/api/reviews')
      .flush(
        { status: 'error', message: 'Некорректное значение поля: email' },
        { status: 400, statusText: 'Bad Request' },
      );
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Некорректное значение поля: email');
    expect(fixture.nativeElement.textContent).toContain('Некорректное значение поля: email');
  });
});
