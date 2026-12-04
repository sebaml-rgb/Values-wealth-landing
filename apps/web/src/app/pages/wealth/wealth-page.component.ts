import { DOCUMENT } from '@angular/common';
import {
  Component,
  OnInit,
  Injector,
  afterNextRender,
  DestroyRef,
  ElementRef,
  viewChild,
  inject,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { initWealthMotion } from './wealth-motion';
import { Title, Meta } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../../core/services/content.service';
import { ContactService } from '../../core/services/contact.service';
import { TurnstileService } from '../../core/turnstile/turnstile.service';
import { StrategyTab, WealthPageContent } from '../../core/models/wealth-content.model';
import { environment } from '../../../environments/environment';

const STRATEGY_TABS: StrategyTab[] = ['fixed', 'equity', 'alts'];

@Component({
  selector: 'app-wealth-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './wealth-page.component.html',
  styleUrl: './wealth-page.component.scss',
})
export class WealthPageComponent implements OnInit {
  private readonly content = inject(ContentService);
  private readonly contact = inject(ContactService);
  private readonly turnstile = inject(TurnstileService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  readonly isDevErrorHints = !environment.production;
  readonly turnstileSiteKey = environment.turnstileSiteKey?.trim() ?? '';
  readonly turnstileHost = viewChild<ElementRef<HTMLElement>>('turnstileHost');
  readonly turnstileToken = signal('');
  private turnstileWidgetId?: string;
  private turnstileInitStarted = false;
  readonly page = signal<WealthPageContent | null>(null);
  private motionCleanup?: () => void;
  private motionScheduled = false;
  readonly loadError = signal(false);
  readonly contactState = signal<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  readonly strategyTab = signal<StrategyTab>('fixed');

  form = {
    nombre: '',
    email: '',
    perfil: '',
    mensaje: '',
    website: '',
  };

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => {
      this.motionCleanup?.();
      if (this.turnstileWidgetId) this.turnstile.remove(this.turnstileWidgetId);
    });

    this.content
      .getWealthPage()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.page.set(data);
          this.applySeo(data);
          this.scheduleMotion();
          this.scheduleTurnstile();
        },
        error: () => this.loadError.set(true),
      });
  }

  private applySeo(data: WealthPageContent): void {
    const seo = data.seo;
    this.title.setTitle(seo.title);
    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({ property: 'og:title', content: seo.title });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: seo.title });
    this.meta.updateTag({ name: 'twitter:description', content: seo.description });

    const origin = this.doc.defaultView?.location.origin || 'https://valuescorp.cl';
    const canonical = seo.canonical?.trim() || `${origin}/`;
    let link = this.doc.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.href = canonical.startsWith('http') ? canonical : new URL(canonical, origin).href;
    this.meta.updateTag({ property: 'og:url', content: link.href });

    if (seo.ogImage) {
      const ogImage = seo.ogImage.startsWith('http') ? seo.ogImage : new URL(seo.ogImage, origin).href;
      this.meta.updateTag({ property: 'og:image', content: ogImage });
      this.meta.updateTag({ name: 'twitter:image', content: ogImage });
    }
  }

  private scheduleTurnstile(): void {
    if (!this.turnstileSiteKey || this.turnstileInitStarted) return;
    this.turnstileInitStarted = true;
    runInInjectionContext(this.injector, () => {
      afterNextRender(() => void this.initTurnstile());
    });
  }

  private async initTurnstile(): Promise<void> {
    const el = this.turnstileHost()?.nativeElement;
    if (!el || !this.turnstileSiteKey) return;
    try {
      if (this.turnstileWidgetId) this.turnstile.remove(this.turnstileWidgetId);
      this.turnstileWidgetId = await this.turnstile.render(el, this.turnstileSiteKey, (token) =>
        this.turnstileToken.set(token),
      );
    } catch {
      this.turnstileToken.set('');
    }
  }

  contactSubmitDisabled(): boolean {
    if (this.contactState() === 'sending' || this.contactState() === 'sent') return true;
    if (this.turnstileSiteKey && !this.turnstileToken()) return true;
    return false;
  }

  private scheduleMotion(): void {
    if (this.motionScheduled) return;
    this.motionScheduled = true;
    runInInjectionContext(this.injector, () => {
      afterNextRender(() => this.initMotion());
    });
  }

  private initMotion(): void {
    this.motionCleanup?.();
    const root = this.host.nativeElement.querySelector('.vc-ws-page');
    if (root) this.motionCleanup = initWealthMotion(root);
  }

  setStrategyTab(tab: StrategyTab): void {
    this.strategyTab.set(tab);
  }

  onStrategyTabKeydown(event: KeyboardEvent, tab: StrategyTab): void {
    const idx = STRATEGY_TABS.indexOf(tab);
    let next: StrategyTab | null = null;
    if (event.key === 'ArrowRight') next = STRATEGY_TABS[(idx + 1) % STRATEGY_TABS.length];
    if (event.key === 'ArrowLeft') next = STRATEGY_TABS[(idx - 1 + STRATEGY_TABS.length) % STRATEGY_TABS.length];
    if (event.key === 'Home') next = STRATEGY_TABS[0];
    if (event.key === 'End') next = STRATEGY_TABS[STRATEGY_TABS.length - 1];
    if (!next) return;
    event.preventDefault();
    this.setStrategyTab(next);
    const root = this.host.nativeElement.querySelector('.vc-ws-page');
    const btn = root?.querySelector(`#vc-ws-tab-${next}`) as HTMLButtonElement | null | undefined;
    btn?.focus();
  }

  strategyTabId(tab: StrategyTab): string {
    return `vc-ws-tab-${tab}`;
  }

  strategyPanelId(): string {
    return 'vc-ws-strategy-panel';
  }

  strategyItems(p: WealthPageContent): WealthPageContent['sections']['estrategia']['tabs'][StrategyTab] {
    return p.sections.estrategia.tabs[this.strategyTab()];
  }

  heroTitleLines(p: WealthPageContent): string[] {
    const lines = p.hero.titleLines?.filter((l) => l.trim());
    if (lines?.length) return lines;
    return [p.hero.title];
  }

  contactPrivacyTail(note: string): string {
    return note.replace(/^Al enviar aceptas la política de privacidad\.\s*/i, '').trim();
  }

  navPillLinks(p: WealthPageContent): WealthPageContent['nav']['links'] {
    return p.nav.links.filter(
      (link) => link.href !== '#contacto' && link.label.trim().toLowerCase() !== 'contacto',
    );
  }

  submitContact(): void {
    if (this.contactSubmitDisabled()) return;
    this.contactState.set('sending');
    this.contact
      .submit({
        page: 'wealth',
        nombre: this.form.nombre,
        email: this.form.email,
        perfil: this.form.perfil,
        mensaje: this.form.mensaje,
        website: this.form.website,
        turnstileToken: this.turnstileToken() || undefined,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (r) => {
          if (r.ok) {
            this.contactState.set('sent');
            this.form = { nombre: '', email: '', perfil: '', mensaje: '', website: '' };
            this.turnstileToken.set('');
            if (this.turnstileWidgetId) this.turnstile.reset(this.turnstileWidgetId);
          } else {
            this.contactState.set('failed');
            if (this.turnstileWidgetId) this.turnstile.reset(this.turnstileWidgetId);
            this.turnstileToken.set('');
          }
        },
        error: () => {
          this.contactState.set('failed');
          if (this.turnstileWidgetId) this.turnstile.reset(this.turnstileWidgetId);
          this.turnstileToken.set('');
        },
      });
  }
}
