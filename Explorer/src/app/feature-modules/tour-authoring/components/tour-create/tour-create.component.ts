import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Tour } from '../../models/tour.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ActivatedRoute } from '@angular/router';
import { TourRequestService } from 'src/app/feature-modules/tour-request/tour-request.service';
import { TourRequest } from 'src/app/feature-modules/tour-request/model/tour-request.model';

@Component({
  selector: 'xp-tour-create',
  templateUrl: './tour-create.component.html',
  styleUrls: ['./tour-create.component.css']
})
export class TourCreateComponent implements OnInit {
  authorId: number = 0;
  requestPrefill?: TourRequest;

  constructor(
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute,
    private tourRequestService: TourRequestService
  ) {}

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;

    // Uzmi prosleđeni TourRequest iz navigation state-a
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state ?? history.state;

    if (state && state['tourRequest']) {
      this.requestPrefill = state['tourRequest'] as TourRequest;
    }
  }

  onTourCreated(tour: Tour): void {
    // Navigate back to tours list
    this.router.navigate(['/tours']);
  }

  onCancel(): void {
    this.router.navigate(['/tours']);
  }
}
