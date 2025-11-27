import { Component, OnInit } from '@angular/core';
import { MonumentService } from '../../services/monument.service';
import { FacilitiesService } from '../../services/facilities.service';
import { Facility } from 'src/app/feature-modules/administration/model/facility.model';
import { Monument } from 'src/app/feature-modules/administration/model/monument.model';

@Component({
  selector: 'xp-map-page',
  templateUrl: './map-page.component.html',
  styleUrls: ['./map-page.component.css']
})
export class MapPageComponent implements OnInit {

  monuments: Monument[] = [];
  facilities: Facility[] = []; 

  constructor(private monumentService: MonumentService, private facilitiesService: FacilitiesService) {}

  ngOnInit(): void {
    this.monumentService.getAllMonuments().subscribe(monuments => {
      this.monuments = [...monuments];  
    });

    this.facilitiesService.getAllFacilities().subscribe(facilities =>{
      this.facilities = [...facilities]; 
    }); 
  }
}
