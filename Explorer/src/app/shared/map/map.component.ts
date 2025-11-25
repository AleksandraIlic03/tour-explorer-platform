import { Component, AfterViewInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import * as L from 'leaflet';
import { Monument } from 'src/app/feature-modules/administration/model/monument.model';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css'],
})
export class MapComponent implements AfterViewInit {
  private map: any;
  
  @Input() markers: Monument[] = [];

  constructor() {}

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
      const coord = e.latlng;
      const lat = coord.lat;
      const lng = coord.lng;
      new L.Marker([lat, lng]).addTo(this.map);
    });
  }

   ngOnChanges(changes: SimpleChanges): void {
    if (changes['markers'] && this.map) {
      this.addMarkers();
    }
  }

  private addMarkers(): void {
    if (!this.markers || this.markers.length === 0) return;

    const markerBounds = L.latLngBounds([]);

    this.markers.forEach((m) => {
      const marker = L.marker([m.location.latitude, m.location.longitude])
        .addTo(this.map)
        .bindPopup(`<b>${m.name}</b><br>${m.description}`);
    
      markerBounds.extend(marker.getLatLng()); 
    });

    this.map.fitBounds(markerBounds, { padding: [50, 50] });
  }


}
