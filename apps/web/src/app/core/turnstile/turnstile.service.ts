import { Injectable } from '@angular/core';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

@Injectable({ providedIn: 'root' })
export class TurnstileService {
  private scriptLoading?: Promise<void>;

  loadScript(): Promise<void> {
    if (window.turnstile) return Promise.resolve();
    if (this.scriptLoading) return this.scriptLoading;
    this.scriptLoading = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-vc-turnstile]');
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset['vcTurnstile'] = '1';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('turnstile_script_failed'));
      document.head.appendChild(script);
    });
    return this.scriptLoading;
  }

  async render(
    container: HTMLElement,
    siteKey: string,
    onToken: (token: string) => void,
  ): Promise<string> {
    await this.loadScript();
    if (!window.turnstile) throw new Error('turnstile_unavailable');
    return window.turnstile.render(container, {
      sitekey: siteKey,
      callback: (token) => onToken(token),
      'expired-callback': () => onToken(''),
      'error-callback': () => onToken(''),
    });
  }

  reset(widgetId?: string): void {
    window.turnstile?.reset(widgetId);
  }

  remove(widgetId: string): void {
    window.turnstile?.remove(widgetId);
  }
}
