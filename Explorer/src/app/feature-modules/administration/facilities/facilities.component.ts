import { Component, OnInit } from '@angular/core';
import { Facility } from '../model/facility.model';
import { FacilityType } from '../model/facility-type.enum';
import { AdministrationService } from '../administration.service';

@Component({
  selector: 'xp-facilities',
  templateUrl: './facilities.component.html',
  styleUrls: ['./facilities.component.css']
})
export class FacilitiesComponent implements OnInit {

  facilities: Facility[] = [];

  facilityTypeNames = {
    [FacilityType.wc]: 'WC',
    [FacilityType.restaurant]: 'Restoran',
    [FacilityType.parking]: 'Parking',
    [FacilityType.other]: 'Ostalo'
  };

  constructor(private service: AdministrationService) {}

  ngOnInit(): void {
    this.service.getFacilities().subscribe({
      next: (result) => this.facilities = result.results,
      error: (err) => console.log(err)
    });
  }
}
