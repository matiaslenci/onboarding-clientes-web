import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'lc-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen grid lg:grid-cols-2">
      <div class="hidden lg:flex bg-primary text-white flex-col justify-between p-12 relative overflow-hidden">
        <div class="flex items-center gap-3">
          <span class="w-10 h-10 rounded-btn bg-white text-primary font-display font-extrabold flex items-center justify-center text-xl">L</span>
          <span class="font-display font-extrabold text-xl">Lenci Desarrollo Web</span>
        </div>

        <div class="relative z-10">
          <h1 class="font-display text-4xl font-extrabold leading-tight max-w-lg">
            El portal donde tu proyecto vive en orden.
          </h1>
          <p class="mt-4 text-white/80 max-w-md text-body-md">
            Fases, capacitación y entregables — todo en un solo lugar, con claridad y profesionalismo.
          </p>
        </div>

        <div class="text-white/60 text-body-sm">© Lenci Desarrollo Web</div>

        <div class="absolute -right-24 -bottom-24 w-96 h-96 rounded-full bg-white/5"></div>
        <div class="absolute -right-6 top-1/3 w-40 h-40 rounded-full bg-white/5"></div>
      </div>

      <div class="flex flex-col items-center justify-center px-6 py-16">
        <div class="w-full max-w-sm">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class AuthLayoutComponent {}
