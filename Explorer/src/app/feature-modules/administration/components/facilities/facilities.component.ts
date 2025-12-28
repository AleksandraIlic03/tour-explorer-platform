import { Component, OnInit } from '@angular/core';
import { AdministrationService } from '../../services/administration.service';
import { Facility } from '../../models/facility.model';
import { FacilityType } from '../../models/facility-type.enum';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-facilities',
  templateUrl: './facilities.component.html',
  styleUrls: ['./facilities.component.css']
})
export class FacilitiesComponent implements OnInit {

  facilities: Facility[] = [];
  selectedFacility: Facility | null = null;
  shouldRenderFacilityForm: boolean = false;
  shouldEdit: boolean = false;

  facilityTypeNames = {
    [FacilityType.wc]: 'WC',
    [FacilityType.restaurant]: 'Restoran',
    [FacilityType.parking]: 'Parking',
    [FacilityType.other]: 'Ostalo'
  };

  constructor(private service: AdministrationService) {}

  ngOnInit(): void {
    this.getFacilities();
  }

  getFacilities(): void {
    this.service.getFacilities().subscribe({
      next: (result: PagedResults<Facility>) => this.facilities = result.results,
      error: (err) => console.log(err)
    });
  }

  deleteFacility(id: number): void {
    this.service.deleteFacility(id).subscribe({
      next: () => this.getFacilities(),
      error: (err) => console.log(err)
    });
  }

  onEditClicked(facility: Facility): void {
    this.selectedFacility = facility;
    this.shouldRenderFacilityForm = true;
    this.shouldEdit = true;
  }

  onAddClicked(): void {
    this.selectedFacility = null;
    this.shouldRenderFacilityForm = true;
    this.shouldEdit = false;
  }
}
