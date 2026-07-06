import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Button } from '../../../shared/components/button/button';

@Component({
  selector: 'app-client-new',
  imports: [FormsModule, RouterLink, Button],
  templateUrl: './client-new.html',
  styleUrl: './client-new.scss',
})
export class ClientNew {
  name = '';
  email = '';

  constructor(private router: Router) {}

  onSubmit() {
    this.router.navigate(['/admin']);
  }
}
