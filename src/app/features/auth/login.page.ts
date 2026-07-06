import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { MockStore } from '../../core/mock/mock-store';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'lc-login-page',
  standalone: true,
  imports: [FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 class="font-display text-h3 mb-2">Iniciar sesión</h2>
    <p class="text-secondary mb-6">Accedé al portal con tu correo corporativo.</p>

    <form (ngSubmit)="submit()" #f="ngForm" class="space-y-4">
      <div>
        <label class="lc-label" for="email">Correo</label>
        <input
          id="email"
          type="email"
          class="lc-input"
          [(ngModel)]="email"
          name="email"
          required
          placeholder="nombre@empresa.com"
        />
      </div>

      <div>
        <label class="lc-label" for="password">Contraseña</label>
        <input
          id="password"
          type="password"
          class="lc-input"
          [(ngModel)]="password"
          name="password"
          required
          placeholder="••••••••"
        />
      </div>

      @if (error()) {
        <div class="flex items-start gap-2 p-3 rounded-btn bg-red-50 text-error text-body-sm">
          <lc-icon name="alert-triangle" size="16" />
          <span>{{ error() }}</span>
        </div>
      }

      <button type="submit" class="lc-btn-primary w-full">Entrar</button>
    </form>

    <div class="mt-8 p-4 rounded-card bg-neutral border border-border">
      <p class="text-label-sm mb-3">Acceso rápido (demo)</p>
      <div class="grid gap-2">
        @for (u of store.users(); track u.id) {
          <button (click)="quickLogin(u.email)" class="text-left px-3 py-2 rounded-btn bg-surface border border-border hover:border-primary text-body-sm flex items-center justify-between">
            <span>
              <span class="font-semibold">{{ u.name }}</span>
              <span class="text-secondary block text-xs">{{ u.email }}</span>
            </span>
            <span class="lc-chip-neutral">{{ roleLabel(u.role) }}</span>
          </button>
        }
      </div>
    </div>
  `,
})
export class LoginPageComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);
  readonly store = inject(MockStore);

  email = '';
  password = '';
  error = signal('');

  submit(): void {
    if (!this.auth.login(this.email, this.password)) {
      this.error.set('No pudimos encontrar una cuenta con ese correo.');
      return;
    }
    this.error.set('');
    this.redirect();
  }

  quickLogin(email: string): void {
    this.email = email;
    this.password = 'demo';
    this.submit();
  }

  private redirect(): void {
    const role = this.auth.role();
    if (role === 'super_admin') this.router.navigate(['/admin']);
    else this.router.navigate(['/portal']);
    this.toast.success('Bienvenido de nuevo');
  }

  roleLabel(role: string) {
    return { super_admin: 'Consultor', admin: 'Admin', employee: 'Empleado' }[role] ?? role;
  }
}
