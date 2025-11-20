import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdministrationService } from '../administration.service';
import { UserDto, CreateUserDto } from '../model/user.model';

@Component({
  selector: 'xp-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent {
  users: UserDto[] = [];
  createForm: FormGroup;

  constructor(
    private adminService: AdministrationService,
    private fb: FormBuilder
  ) {
    this.createForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.getUsers();
  }

  getUsers(): void {
    this.adminService.getUsers().subscribe({
      next: (result: UserDto[]) => {
        this.users = result;
        console.log("Korisnici uspešno učitani:", result);
      },
      error: (err) => console.error(err)
    });
  }


  onCreateUser(): void {
    if (this.createForm.invalid) return;

    const newUser: CreateUserDto = this.createForm.value;
    this.adminService.createUser(newUser).subscribe(user => {
      this.users.push(user);
      this.createForm.reset();
    });
  }

  onBlockUser(user: UserDto): void {
    if (!confirm(`Are you sure you want to block ${user.username}?`)) return;

    this.adminService.blockUser(user.id).subscribe(() => {
      user.isActive = false;
    });
  }
}
