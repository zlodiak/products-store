import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MissionData } from '../models/mission.model';

@Injectable({
  providedIn: 'root',
})
export class AboutService {
  private http = inject(HttpClient);
  private apiUrl = '/api/mission';

  getMission(): Observable<MissionData> {
    return this.http.get<MissionData>(this.apiUrl);
  }
}
