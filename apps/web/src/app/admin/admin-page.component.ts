import { Component } from '@angular/core';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent {
  readonly isWordPress = environment.contentProvider === 'wordpress';
  readonly wpAdminUrl = environment.wordpressAdminUrl;
  readonly wpRestUrl = environment.wordpressWealthPath;
}
