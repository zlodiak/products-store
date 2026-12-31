import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ManagersResponse } from '../models/manager.model';

@Injectable({
  providedIn: 'root',
})
export class ManagersService {
  private http = inject(HttpClient);
  private apiUrl = '/api/managers';

  getManagers(): Observable<ManagersResponse> {
    return this.http.get<ManagersResponse>(this.apiUrl);
  }
}
