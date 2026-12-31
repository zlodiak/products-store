import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { Managers } from './managers';
import { ManagersResponse } from '../../models/manager.model';

describe('Managers', () => {
  let fixture: ComponentFixture<Managers>;
  let httpMock: HttpTestingController;

  const mockResponse: ManagersResponse = {
    status: 'ok',
    data: {
      managers: [
        {
          id: 1,
          name: 'Анна Смирнова',
          email: 'anna.smirnova@products-store.ru',
          image_url: '/api/static/managers/anna-smirnova.jpg',
        },
        {
          id: 2,
          name: 'Дмитрий Волков',
          email: 'dmitry.volkov@products-store.ru',
          image_url: '/api/static/managers/dmitry-volkov.jpg',
        },
      ],
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Managers],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(Managers);
    fixture.detectChanges();
  }

  it('создаётся', () => {
    createComponent();
    httpMock.expectOne('/api/managers').flush(mockResponse);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('показывает индикатор загрузки до ответа', () => {
    createComponent();
    expect(fixture.nativeElement.textContent).toContain('Загрузка');
    httpMock.expectOne('/api/managers').flush(mockResponse);
  });

  it('рендерит карточки менеджеров после загрузки', () => {
    createComponent();
    httpMock.expectOne('/api/managers').flush(mockResponse);
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('.manager-card');
    expect(cards.length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Анна Смирнова');
    expect(fixture.nativeElement.textContent).toContain('Дмитрий Волков');
  });

  it('формирует кликабельные mailto-ссылки и корректные src изображений', () => {
    createComponent();
    httpMock.expectOne('/api/managers').flush(mockResponse);
    fixture.detectChanges();

    const emailLinks: NodeListOf<HTMLAnchorElement> =
      fixture.nativeElement.querySelectorAll('.manager-email');
    expect(emailLinks.length).toBe(2);
    expect(emailLinks[0].getAttribute('href')).toBe('mailto:anna.smirnova@products-store.ru');
    expect(emailLinks[1].getAttribute('href')).toBe('mailto:dmitry.volkov@products-store.ru');

    const images: NodeListOf<HTMLImageElement> =
      fixture.nativeElement.querySelectorAll('.manager-photo img');
    expect(images.length).toBe(2);
    expect(images[0].getAttribute('src')).toBe('/api/static/managers/anna-smirnova.jpg');
  });

  it('показывает пустое состояние при отсутствии менеджеров', () => {
    createComponent();
    httpMock.expectOne('/api/managers').flush({ status: 'ok', data: { managers: [] } });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Менеджеры не найдены');
    expect(fixture.nativeElement.querySelectorAll('.manager-card').length).toBe(0);
  });

  it('показывает состояние ошибки и позволяет повторить запрос', () => {
    createComponent();
    httpMock
      .expectOne('/api/managers')
      .flush('boom', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Не удалось загрузить');

    const retry: HTMLButtonElement = fixture.nativeElement.querySelector('.retry-button');
    expect(retry).toBeTruthy();
    retry.click();
    fixture.detectChanges();

    httpMock.expectOne('/api/managers').flush(mockResponse);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.manager-card').length).toBe(2);
  });
});
