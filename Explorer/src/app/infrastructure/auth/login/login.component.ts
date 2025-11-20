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
  });
}

}
