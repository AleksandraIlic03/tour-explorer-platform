import { Component, AfterViewInit, Input, OnChanges, SimpleChanges, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { Monument } from 'src/app/feature-modules/administration/model/monument.model';
import { Facility } from 'src/app/feature-modules/administration/model/facility.model';
import { FacilityType } from 'src/app/feature-modules/administration/model/facility-type.enum';
import { Position } from 'src/app/feature-modules/tour-map/model/position.model';
import { PositionService } from 'src/app/feature-modules/tour-map/services/position.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css'],
})
export class MapComponent implements OnInit, AfterViewInit {
  private map: any;
  private currentMarker: L.Marker | null = null
  private touristId: number;
  private allMarkers: L.Marker[] = [];

  @Input() markers: Monument[] = [];
  @Input() facilities: Facility[] = [];

  constructor(private positionService: PositionService, private authService: AuthService) { }
  
  ngOnInit(): void {
    this.touristId = this.authService.user$.value.id;
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [45.2396, 19.8227],
      zoom: 13,
    });

    const tiles = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 18,
        minZoom: 3,
        attribution:
          '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    );
    tiles.addTo(this.map);
    this.addMarkers();
    this.registerOnClick(); 
  }

  ngAfterViewInit(): void {
    let DefaultIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-icon.png',
    });

    L.Marker.prototype.options.icon = DefaultIcon;
    this.initMap();
  }

  registerOnClick(): void {
    this.map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;

      if (this.currentMarker)
        this.map.removeLayer(this.currentMarker);

      this.currentMarker = L.marker([lat, lng]).addTo(this.map);

      const position: Position = {
        touristId: this.touristId,
        latitude: lat,
        longitude: lng
      };

      this.positionService.upsertPosition(position);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
   if (this.map && (changes['markers'] || changes['facilities'])) {
    this.addMarkers();
  }
  }

  private addMarkers(): void {
    if (!this.markers || this.markers.length === 0) return;

    const markerBounds = L.latLngBounds([]);

    if (this.markers) {
      this.markers.forEach(m => {
        const marker = L.marker([m.location.latitude, m.location.longitude])
          .addTo(this.map)
          .bindPopup(`<b>${m.name}</b><br>${m.description}`);
           this.allMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
      });
    }
    if (this.facilities) {
      this.facilities.forEach(f => {
        const typeName = FacilityType[f.type]; 
        const marker = L.marker([f.latitude, f.longitude], {
          icon: L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png', iconSize: [25, 41] }) 
        })
        .addTo(this.map)
        .bindPopup(`<b>${f.name}</b><br>${typeName}`);
         this.allMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
      });
    }

    this.map.fitBounds(markerBounds, { padding: [50, 50] });
  }


}
