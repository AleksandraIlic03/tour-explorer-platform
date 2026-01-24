import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdministrationService } from '../../services/administration.service';
import { Facility } from '../../models/facility.model';
import { FacilityType } from '../../models/facility-type.enum';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'xp-facilities',
  templateUrl: './facilities.component.html',
  styleUrls: ['./facilities.component.css']
})
export class FacilitiesComponent implements OnInit {

  facilities: Facility[] = [];

  facilityTypeNames = {
    [FacilityType.wc]: 'WC',
    [FacilityType.restaurant]: 'Restaurant',
    [FacilityType.parking]: 'Parking',
    [FacilityType.other]: 'Other'
  };

  constructor(
    private service: AdministrationService,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.getFacilities();
  }

  getFacilities(): void {
    this.service.getFacilities().subscribe({
      next: (result: PagedResults<Facility>) => this.facilities = result.results,
      error: () => {
        this.toastService.error('Failed to load facilities');
      }
    });
  }

  deleteFacility(id: number): void {
    this.service.deleteFacility(id).subscribe({
      next: () => {
        this.getFacilities();
        this.toastService.success('Facility deleted successfully');
      },
      error: () => {
        this.toastService.error('Failed to delete facility');
      }
    });
  }

  onEditClicked(facility: Facility): void {
    this.router.navigate(['/facilities', facility.id, 'edit']);
  }

  onAddClicked(): void {
    this.router.navigate(['/facilities/new']);
  }
}
