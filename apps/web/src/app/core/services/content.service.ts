import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WealthPageContent } from '../models/wealth-content.model';

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);

  getWealthPage(): Observable<WealthPageContent> {
    if (environment.contentProvider === 'wordpress') {
      return this.http
        .get<{ ok: boolean; data: WealthPageContent }>(environment.wordpressWealthPath)
        .pipe(
          map((r) => r.data),
          catchError(() => this.getWealthPageLegacy()),
        );
    }
    return this.getWealthPageLegacy();
  }

  private getWealthPageLegacy(): Observable<WealthPageContent> {
    return this.http
      .get<{ ok: boolean; data: WealthPageContent }>(
        `${environment.apiBaseUrl}/api/v1/pages/wealth`,
      )
      .pipe(map((r) => r.data));
  }

  saveWealthPage(body: WealthPageContent, adminToken: string): Observable<{ ok: boolean }> {
    return this.http.put<{ ok: boolean }>(
      `${environment.apiBaseUrl}/api/v1/admin/pages/wealth`,
      body,
      { headers: { Authorization: `Bearer ${adminToken}` } },
    );
  }
}
