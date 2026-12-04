import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WealthPageContent } from '../models/wealth-content.model';
import { sanitizeWealthContent } from '../utils/cms-url';

type WealthApiResponse = { ok?: boolean; data?: WealthPageContent };

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);

  getWealthPage(): Observable<WealthPageContent> {
    if (environment.contentProvider === 'wordpress') {
      return this.fetchWordPress().pipe(
        switchMap((data) => (data ? of(data) : this.getWealthPageLegacy())),
        catchError(() => this.getWealthPageLegacy()),
      );
    }
    return this.getWealthPageLegacy();
  }

  private fetchWordPress(): Observable<WealthPageContent | null> {
    const paths = [environment.wordpressWealthPath];
    if (!environment.production && (environment as { wordpressDirectUrl?: string }).wordpressDirectUrl) {
      paths.push((environment as { wordpressDirectUrl?: string }).wordpressDirectUrl!);
    }

    const tryPath = (index: number): Observable<WealthPageContent | null> => {
      if (index >= paths.length) return of(null);
      return this.http.get<WealthApiResponse>(paths[index]).pipe(
        map((r) => {
          if (!r?.ok || !r.data) return null;
          return sanitizeWealthContent(r.data);
        }),
        catchError(() => tryPath(index + 1)),
      );
    };
    return tryPath(0);
  }

  private getWealthPageLegacy(): Observable<WealthPageContent> {
    return this.http.get<WealthApiResponse>(`${environment.apiBaseUrl}/api/v1/pages/wealth`).pipe(
      map((r) => {
        if (!r?.ok || !r.data) throw new Error('legacy_cms_empty');
        return sanitizeWealthContent(r.data);
      }),
    );
  }
}
