import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WealthPageContent } from '../models/wealth-content.model';

type WealthApiResponse = { ok?: boolean; data?: WealthPageContent };

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);

  getWealthPage(): Observable<WealthPageContent> {
    if (environment.contentProvider === 'wordpress') {
      return this.fetchWordPress().pipe(
        switchMap((data) =>
          data ? of(data) : this.getWealthPageLegacy(),
        ),
        catchError(() => this.getWealthPageLegacy()),
      );
    }
    return this.getWealthPageLegacy();
  }

  private fetchWordPress(): Observable<WealthPageContent | null> {
    const paths = [
      environment.wordpressWealthPath,
      (environment as { wordpressDirectUrl?: string }).wordpressDirectUrl,
    ].filter(Boolean) as string[];

    const tryPath = (index: number): Observable<WealthPageContent | null> => {
      if (index >= paths.length) return of(null);
      return this.http.get<WealthApiResponse>(paths[index]).pipe(
        map((r) => (r?.ok && r.data ? r.data : null)),
        catchError(() => tryPath(index + 1)),
      );
    };
    return tryPath(0);
  }

  private getWealthPageLegacy(): Observable<WealthPageContent> {
    return this.http
      .get<WealthApiResponse>(`${environment.apiBaseUrl}/api/v1/pages/wealth`)
      .pipe(
        map((r) => {
          if (!r?.ok || !r.data) throw new Error('legacy_cms_empty');
          return r.data;
        }),
      );
  }

  saveWealthPage(body: WealthPageContent, adminToken: string): Observable<{ ok: boolean }> {
    return this.http.put<{ ok: boolean }>(
      `${environment.apiBaseUrl}/api/v1/admin/pages/wealth`,
      body,
      { headers: { Authorization: `Bearer ${adminToken}` } },
    );
  }
}
