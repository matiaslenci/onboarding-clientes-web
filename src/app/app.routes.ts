import { Routes } from '@angular/router';

// Layouts
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { ClientLayout } from './layouts/client-layout/client-layout';

// Features (Auth)
import { Login } from './features/auth/login/login';
import { Invitation } from './features/auth/invitation/invitation';

// Features (Admin)
import { ClientList } from './features/admin/client-list/client-list';
import { ClientNew } from './features/admin/client-new/client-new';
import { ClientDetail } from './features/admin/client-detail/client-detail';
import { DocumentEditor } from './features/admin/document-editor/document-editor';

// Features (Client)
import { Dashboard } from './features/client/dashboard/dashboard';
import { DocumentViewer } from './features/client/document-viewer/document-viewer';

// Guards
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: '',
    component: AuthLayout,
    children: [
      { path: 'login', component: Login },
      { path: 'invitation/:token', component: Invitation }
    ]
  },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard, roleGuard(['super_admin'])],
    children: [
      { path: '', component: ClientList },
      { path: 'clients/new', component: ClientNew },
      { path: 'clients/:id', component: ClientDetail },
      { path: 'clients/:id/documents/:docId/edit', component: DocumentEditor }
    ]
  },
  {
    path: 'client',
    component: ClientLayout,
    canActivate: [authGuard, roleGuard(['admin', 'employee'])],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'documents/:docId', component: DocumentViewer }
    ]
  }
];
