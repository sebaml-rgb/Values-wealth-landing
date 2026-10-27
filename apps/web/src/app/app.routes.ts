import { Routes } from '@angular/router';
import { WealthPageComponent } from './pages/wealth/wealth-page.component';
import { AdminPageComponent } from './admin/admin-page.component';

export const routes: Routes = [
  { path: '', component: WealthPageComponent },
  { path: 'admin', component: AdminPageComponent },
  { path: '**', redirectTo: '' },
];
