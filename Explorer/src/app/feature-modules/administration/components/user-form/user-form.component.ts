import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdministrationService } from '../../services/administration.service';
import { CreateUserDto } from '../../models/user.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'xp-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css']
})
export class UserFormComponent implements OnInit {
  createForm: FormGroup;

  constructor(
    private adminService: AdministrationService,
    private fb: FormBuilder,
    private router: Router,
    private toastService: ToastService
  ) {
    this.createForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['Author', Validators.required]
    });
  }

  ngOnInit(): void {}

  onCreateUser(): void {
    if (this.createForm.invalid) {
      this.toastService.warning('Please fill in all required fields correctly');
      return;
    }

    const newUser: CreateUserDto = this.createForm.value;
    this.adminService.createUser(newUser).subscribe({
      next: () => {
        this.router.navigate(['/users']);
        this.toastService.success('User created successfully');
      },
      error: (err) => {
        this.toastService.error(err.error?.message || 'Failed to create user');
      }
    });
  }
}
