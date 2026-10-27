import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../core/services/content.service';
import { WealthPageContent } from '../core/models/wealth-content.model';

const TOKEN_KEY = 'values_cms_admin_token';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent {
  private readonly content = inject(ContentService);

  token = signal(localStorage.getItem(TOKEN_KEY) || '');
  page = signal<WealthPageContent | null>(null);
  status = signal<'idle' | 'loading' | 'saved' | 'error'>('idle');
  rawJson = signal('');

  connect(): void {
    localStorage.setItem(TOKEN_KEY, this.token());
    this.load();
  }

  load(): void {
    this.status.set('loading');
    this.content.getWealthPage().subscribe({
      next: (data) => {
        this.page.set(data);
        this.rawJson.set(JSON.stringify(data, null, 2));
        this.status.set('idle');
      },
      error: () => this.status.set('error'),
    });
  }

  save(): void {
    let parsed: WealthPageContent;
    try {
      parsed = JSON.parse(this.rawJson()) as WealthPageContent;
    } catch {
      this.status.set('error');
      return;
    }
    this.status.set('loading');
    this.content.saveWealthPage(parsed, this.token()).subscribe({
      next: () => {
        this.page.set(parsed);
        this.status.set('saved');
      },
      error: () => this.status.set('error'),
    });
  }
}
