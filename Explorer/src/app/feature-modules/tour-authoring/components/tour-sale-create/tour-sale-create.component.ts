import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-tour-sale-create',
  templateUrl: './tour-sale-create.component.html',
  styleUrls: ['./tour-sale-create.component.css']
})
export class TourSaleCreateComponent implements OnInit {
  authorId: number = 0;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;
  }

  onBack(): void {
    this.router.navigate(['/tours/sales']);
  }
}
