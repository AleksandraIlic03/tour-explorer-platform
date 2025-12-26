import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Tour } from '../../models/tour.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-tour-create',
  templateUrl: './tour-create.component.html',
  styleUrls: ['./tour-create.component.css']
})
export class TourCreateComponent implements OnInit {
  authorId: number = 0;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;
  }

  onTourCreated(tour: Tour): void {
    // Navigate back to tours list
    this.router.navigate(['/tours']);
  }

  onCancel(): void {
    this.router.navigate(['/tours']);
  }
}
