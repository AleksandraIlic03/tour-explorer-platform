import { Component, OnInit } from '@angular/core';
import { MonumentService } from '../../services/monument.service';
import { Monument } from 'src/app/feature-modules/administration/model/monument.model';

@Component({
  selector: 'xp-map-page',
  templateUrl: './map-page.component.html',
  styleUrls: ['./map-page.component.css']
})
export class MapPageComponent implements OnInit {

  monuments: Monument[] = [];

  constructor(private monumentService: MonumentService) {}

  ngOnInit(): void {
    this.monumentService.getAllMonumentsForTourists().subscribe(monuments => {
      this.monuments = monuments;   
    });
  }
}
