import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AdministrationService } from '../../services/administration.service';
import { UserDto } from '../../models/user.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'xp-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent {
  users: UserDto[] = [];

  constructor(
    private adminService: AdministrationService,
    private router: Router,
    private toastService: ToastService
  ) {}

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
        }
      },
      error: () => {
        this.toastService.error('Failed to load users');
      }
    });
  }

  onBlockUser(user: UserDto): void {
    if (!confirm(`Are you sure you want to block ${user.username}?`)) return;

    this.adminService.blockUser(user.id).subscribe({
      next: () => {
        user.isActive = false;
        this.toastService.success(`User ${user.username} has been blocked`);
      },
      error: () => {
        this.toastService.error('Failed to block user');
      }
    });
  }

  onUnblockUser(user: UserDto): void {
    if(!confirm(`Are you sure you want to unblock ${user.username}?`)) return;

    this.adminService.unblockUser(user.id).subscribe({
      next: () => {
        user.isActive = true;
        this.toastService.success(`User ${user.username} has been unblocked`);
      },
      error: () => {
        this.toastService.error('Failed to unblock user');
      }
    });
  }

  onAddClicked(): void {
    this.router.navigate(['/users/new']);
  }
}
