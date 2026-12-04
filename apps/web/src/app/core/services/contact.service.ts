import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ContactPayload {
  page: 'wealth';
  nombre?: string;
  email: string;
  perfil?: string;
  mensaje?: string;
  website?: string;
  turnstileToken?: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  submit(payload: ContactPayload): Observable<{ ok: boolean; error?: string }> {
    return this.http.post<{ ok: boolean; error?: string }>(
      `${environment.apiBaseUrl}/api/contact`,
      payload,
    );
  }
}
