import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'lc-invitation-page',
  standalone: true,
  imports: [FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-2 mb-6 text-primary">
      <lc-icon name="sparkles" size="18" />
      <span class="text-label-sm">Invitación válida</span>
    </div>

    <h2 class="font-display text-h3 mb-2">Bienvenido al portal</h2>
    <p class="text-secondary mb-6">
      Definí tu contraseña para acceder. Vas a poder usar el portal desde cualquier dispositivo.
    </p>

    <form (ngSubmit)="submit()" class="space-y-4">
      <div>
        <label class="lc-label" for="name">Tu nombre</label>
        <input id="name" [(ngModel)]="name" name="name" class="lc-input" required />
      </div>

      <div>
        <label class="lc-label" for="pwd">Contraseña</label>
        <input id="pwd" type="password" [(ngModel)]="password" name="password" class="lc-input" required minlength="8" />
        <p class="text-xs text-secondary mt-1">Mínimo 8 caracteres.</p>
      </div>

      <div>
        <label class="lc-label" for="pwd2">Repetí la contraseña</label>
        <input id="pwd2" type="password" [(ngModel)]="password2" name="password2" class="lc-input" required />
      </div>

      @if (error()) {
        <div class="flex items-start gap-2 p-3 rounded-btn bg-red-50 text-error text-body-sm">
          <lc-icon name="alert-triangle" size="16" />
          <span>{{ error() }}</span>
        </div>
      }

      <button type="submit" class="lc-btn-primary w-full">Crear cuenta</button>
    </form>
  `,
})
export class InvitationPageComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly token = this.route.snapshot.paramMap.get('token') ?? '';
  name = '';
  password = '';
  password2 = '';
  error = signal('');

  submit(): void {
    if (this.password !== this.password2) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }
    if (this.password.length < 8) {
      this.error.set('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    this.error.set('');
    this.toast.success('Cuenta creada. Ahora iniciá sesión.');
    this.router.navigate(['/login']);
  }
}
