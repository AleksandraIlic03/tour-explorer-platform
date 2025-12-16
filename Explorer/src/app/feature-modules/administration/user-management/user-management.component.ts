import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdministrationService } from '../administration.service';
import { UserDto, CreateUserDto } from '../model/user.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent {
  users: UserDto[] = [];
  createForm: FormGroup;
  showCreateForm = false;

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
      next: (result: any) => { 
        if (Array.isArray(result)) {
          this.users = result;
        } else if (result.results) {
          this.users = result.results;
        } else {
          console.error("Error, data format not recognized");
        }
      },
      error: (err) => console.error(err)
    });
  }

  onCreateUser(): void {
    if (this.createForm.invalid) return;

    const newUser: CreateUserDto = this.createForm.value;
    this.adminService.createUser(newUser).subscribe({
      next: () => {
        this.getUsers();
        this.createForm.reset({ role: 'Administrator' });
      },
      error: (err) => alert('Greška: ' + err.error)
    });
  }

  onBlockUser(user: UserDto): void {
    if (!confirm(`Are you sure you want to block ${user.username}?`)) return;

    this.adminService.blockUser(user.id).subscribe(() => {
      user.isActive = false;
    });
  }

  onUnblockUser(user: UserDto): void {
    if(!confirm(`Are you sure you want to unblock ${user.username}?`)) return;

    this.adminService.unblockUser(user.id).subscribe(() => {
      user.isActive = true;
    });
  }

  toggleCreateForm(): void {
  this.showCreateForm = !this.showCreateForm;

  if (!this.showCreateForm) {
    this.createForm.reset({ role: 'Author' });
  }
}
}
