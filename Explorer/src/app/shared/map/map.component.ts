import { Component, AfterViewInit, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import * as L from 'leaflet';
import { Monument } from 'src/app/feature-modules/administration/model/monument.model';
import { MapService } from './map.service';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css'],
})
export class MapComponent implements AfterViewInit, OnChanges {
  private map: any;
  private clickMarker?: L.Marker; // Marker koji označava izabranu lokaciju u režimu biranja lokacije
                                  // koristi se za prikazivanje i pomeranje markera kada admin bira lokaciju
  
  @Input() markers: Monument[] = [];
  @Input() isLocationPicker: boolean = false;
  @Input() initialLocation?: {latitude: number, longitude: number};
  @Output() locationSelected = new EventEmitter<{latitude: number, longitude: number}>();

  constructor(private mapService: MapService) {}

  private initMap(): void {
    // Ako postoji inicijalna lokacija, centriraj mapu na nju
    const center: [number, number] = this.initialLocation 
      ? [this.initialLocation.latitude, this.initialLocation.longitude]
      : [45.2396, 19.8227];
    
    this.map = L.map('map', {
      center: center,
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
    
    if (this.isLocationPicker && this.initialLocation) {
      this.clickMarker = L.marker([this.initialLocation.latitude, this.initialLocation.longitude]).addTo(this.map);
    }
    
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
      
      // Reverse geocoding - dobijanje adrese iz koordinata
      this.mapService.reverseSearch(lat, lng).subscribe({
        next: (res) => {
          // Adresa je dostupna u res.display_name
        },
        error: (err) => {
          // Greška pri reverse geocoding
        }
      });
      
      if (this.isLocationPicker) {
        // Ukloni prethodni marker ako postoji
        if (this.clickMarker) {
          this.map.removeLayer(this.clickMarker);
        }
        // Dodaj novi marker
        this.clickMarker = L.marker([lat, lng]).addTo(this.map);
        this.locationSelected.emit({ latitude: lat, longitude: lng });
      } else {
        // Standardno ponašanje - dodaj marker bez brisanja
        new L.Marker([lat, lng]).addTo(this.map);
      }
    });
  }

   ngOnChanges(changes: SimpleChanges): void {
    if (changes['markers'] && this.map) {
      this.addMarkers();
    }
    
    if (changes['initialLocation'] && this.map && this.isLocationPicker) {
      // Ukloni prethodni marker
      if (this.clickMarker) {
        this.map.removeLayer(this.clickMarker);
        this.clickMarker = undefined;
      }
      
      // Ako postoji nova inicijalna lokacija, dodaj marker i centriraj mapu
      if (this.initialLocation) {
        this.clickMarker = L.marker([this.initialLocation.latitude, this.initialLocation.longitude]).addTo(this.map);
        this.map.setView([this.initialLocation.latitude, this.initialLocation.longitude], 13);
      }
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
