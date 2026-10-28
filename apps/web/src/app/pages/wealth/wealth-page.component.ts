import {
  Component,
  OnInit,
  Injector,
  afterNextRender,
  DestroyRef,
  ElementRef,
  inject,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { initWealthMotion } from './wealth-motion';
import { Title, Meta } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../../core/services/content.service';
import { ContactService } from '../../core/services/contact.service';
import { StrategyTab, WealthPageContent } from '../../core/models/wealth-content.model';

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
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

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
    this.destroyRef.onDestroy(() => this.motionCleanup?.());

    this.content.getWealthPage().subscribe({
      next: (data) => {
        this.page.set(data);
        this.title.setTitle(data.seo.title);
        this.meta.updateTag({ name: 'description', content: data.seo.description });
        this.scheduleMotion();
      },
      error: () => this.loadError.set(true),
    });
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

  strategyItems(p: WealthPageContent): WealthPageContent['sections']['estrategia']['tabs'][StrategyTab] {
    return p.sections.estrategia.tabs[this.strategyTab()];
  }

  heroTitleLines(p: WealthPageContent): string[] {
    const lines = p.hero.titleLines?.filter((l) => l.trim());
    if (lines?.length) return lines;
    return [p.hero.title];
  }

  /** Enlaces del pill del header (sin «Contacto»; el CTA va aparte). */
  navPillLinks(p: WealthPageContent): WealthPageContent['nav']['links'] {
    return p.nav.links.filter(
      (link) => link.href !== '#contacto' && link.label.trim().toLowerCase() !== 'contacto',
    );
  }

  submitContact(): void {
    if (this.contactState() === 'sending') return;
    this.contactState.set('sending');
    this.contact
      .submit({
        page: 'wealth',
        nombre: this.form.nombre,
        email: this.form.email,
        perfil: this.form.perfil,
        mensaje: this.form.mensaje,
        website: this.form.website,
      })
      .subscribe({
        next: (r) => this.contactState.set(r.ok ? 'sent' : 'failed'),
        error: () => this.contactState.set('failed'),
      });
  }
}
