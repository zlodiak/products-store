import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { ManagersService } from './managers.service';
import { ManagersResponse } from '../models/manager.model';

describe('ManagersService', () => {
  let service: ManagersService;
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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ManagersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('делает GET-запрос на /api/managers', () => {
    service.getManagers().subscribe();

    const req = httpMock.expectOne('/api/managers');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('возвращает список менеджеров из конверта', () => {
    let result: ManagersResponse | undefined;

    service.getManagers().subscribe((response) => {
      result = response;
    });

    httpMock.expectOne('/api/managers').flush(mockResponse);

    expect(result?.status).toBe('ok');
    expect(result?.data.managers.length).toBe(2);
    expect(result?.data.managers[0].email).toBe('anna.smirnova@products-store.ru');
    expect(result?.data.managers[0].image_url).toMatch(/^\/api\/static\/managers\//);
  });

  it('пробрасывает ошибку HTTP-запроса', () => {
    let errored = false;

    service.getManagers().subscribe({
      error: () => {
        errored = true;
      },
    });

    httpMock.expectOne('/api/managers').flush('boom', {
      status: 500,
      statusText: 'Internal Server Error',
    });

    expect(errored).toBe(true);
  });
});
