import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Button } from '../../../shared/components/button/button';

@Component({
  selector: 'app-invitation',
  imports: [FormsModule, Button],
  templateUrl: './invitation.html',
  styleUrl: './invitation.scss',
})
export class Invitation {
  password = '';
  confirmPassword = '';

  constructor(private router: Router) {}

  onSubmit() {
    this.router.navigate(['/client/dashboard']);
  }
}
