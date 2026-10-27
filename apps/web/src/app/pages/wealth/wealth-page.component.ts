import { Component, OnInit, inject, signal } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../../core/services/content.service';
import { ContactService } from '../../core/services/contact.service';
import { WealthPageContent } from '../../core/models/wealth-content.model';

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

  readonly page = signal<WealthPageContent | null>(null);
  readonly loadError = signal(false);
  readonly contactState = signal<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  form = {
    nombre: '',
    email: '',
    perfil: '',
    mensaje: '',
    website: '',
  };

  ngOnInit(): void {
    this.content.getWealthPage().subscribe({
      next: (data) => {
        this.page.set(data);
        this.title.setTitle(data.seo.title);
        this.meta.updateTag({ name: 'description', content: data.seo.description });
      },
      error: () => this.loadError.set(true),
    });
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
