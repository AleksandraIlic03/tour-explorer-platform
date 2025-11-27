import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { Login } from '../model/login.model';

@Component({
  selector: 'xp-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  errorMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
  });

  login(): void {
  if (this.loginForm.invalid) return;

  this.errorMessage = ''; // Clear previous errors

  const login: Login = {
    username: this.loginForm.value.username || "",
    password: this.loginForm.value.password || "",
  };

  this.authService.login(login).subscribe({
    next: () => {
      const user = this.authService.user$.getValue();
      if (user.role === 'Administrator') {
        this.router.navigate(['/users']);
      } else {
        this.router.navigate(['/home']);
      }
    },
    error: (err) => {
      if (err.status === 401) {
        this.errorMessage = 'Invalid username or password. Please try again.';
      } else if (err.status === 400) {
        this.errorMessage = 'Invalid login credentials. Please check your input.';
      } else {
        this.errorMessage = 'An error occurred. Please try again later.';
      }
    }
  });
}

}
