import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'xp-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent implements OnInit {

  user: User | undefined;
  currentRoute: string = '';

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    
  }

  onLogout(): void {
    this.authService.logout();
  }
}
