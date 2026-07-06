import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Button } from '../../../shared/components/button/button';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, Button],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  email = '';
  password = '';

  private router = inject(Router);
  private auth = inject(AuthService);

  onSubmit() {
    const success = this.auth.login(this.email, this.password);
    if (!success) {
      alert('Credenciales incorrectas');
      return;
    }

    const role = this.auth.role();
    if (role === 'super_admin') {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/client/dashboard']);
    }
  }
}
