import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from './infrastructure/auth/auth.service';
import { User } from './infrastructure/auth/model/user.model';
import { BadgeNotificationService } from './feature-modules/stakeholders/services/badge-notification.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Explorer';
    user: User | undefined;

  constructor(
    private authService: AuthService,
    private badgeNotificationService: BadgeNotificationService
  ) { }


  ngOnInit(): void {
    this.checkIfUserExists();

    // Izloži badgeNotificationService globalno
    (window as any).badgeNotificationService = this.badgeNotificationService;

    this.authService.user$.subscribe(user => {
      this.user = user;
      if (user) {
        this.badgeNotificationService.startMonitoring();
      }
    });
  }

  ngOnDestroy(): void {
    this.badgeNotificationService.stopMonitoring();
  }

  private checkIfUserExists(): void {
    this.authService.checkIfUserExists();
  }
}
