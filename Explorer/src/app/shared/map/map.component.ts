import { Component, AfterViewInit, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet-routing-machine';
import { Monument } from 'src/app/feature-modules/administration/model/monument.model';
import { Facility } from 'src/app/feature-modules/administration/model/facility.model';
import { FacilityType } from 'src/app/feature-modules/administration/model/facility-type.enum';
import { MapService } from './map.service';
import { Position } from 'src/app/feature-modules/tour-map/model/position.model';
import { PositionService } from 'src/app/feature-modules/tour-map/services/position.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { KeyPoint } from 'src/app/feature-modules/tour-authoring/model/key-point.model';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css'],
})
export class MapComponent implements OnInit, AfterViewInit, OnChanges {
  private map: any;
  private originMarker: L.Marker | null = null;
  private destinationMarker: L.Marker | null = null;
  private routeControl: any = null;
  private touristId: number;
  private clickMarker?: L.Marker; // Marker koji označava izabranu lokaciju u režimu biranja lokacije
                                  // koristi se za prikazivanje i pomeranje markera kada admin bira lokaciju
  private displayedMarkers: L.Marker[] = []; // Svi prikazani markeri (monuments, keypoints, facilities)

  @Input() markers: Monument[] = [];
  @Input() facilities: Facility[] = [];
  @Input() keyPoints: KeyPoint[] = [];
  @Input() isLocationPicker: boolean = false;
  @Input() initialLocation?: {latitude: number, longitude: number};
  @Output() locationSelected = new EventEmitter<{latitude: number, longitude: number}>();

  constructor(private positionService: PositionService, private authService: AuthService, private mapService: MapService) { }
  
  ngOnInit(): void {
    this.touristId = this.authService.user$.value.id;
  }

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
    this.setRoute()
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
  
    
      if (this.isLocationPicker) {
        // Admin rezim - biranje lokacije spomenika
        if (this.clickMarker) {
          this.map.removeLayer(this.clickMarker);
        }
        this.clickMarker = L.marker([lat, lng]).addTo(this.map);
        this.locationSelected.emit({ latitude: lat, longitude: lng });
      } else {
        if (this.originMarker)
        {
          this.destinationMarker = L.marker([lat, lng]);
        } else
        {
          this.originMarker = L.marker([lat, lng], { draggable: true }).addTo(this.map);
          this.originMarker.on("dragend", () => this.setRoute());
        }

        this.setRoute();

        const position: Position = {
          touristId: this.touristId,
          latitude: lat,
          longitude: lng
        };

        this.positionService.upsertPosition(position);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.map && (changes['markers'] || changes['facilities'] || changes['keyPoints'])) {
      this.addMarkers();
    }

    if (changes['initialLocation'] && this.map && this.isLocationPicker) {
      if (this.clickMarker) {
        this.map.removeLayer(this.clickMarker);
        this.clickMarker = undefined;
      }

      if (this.initialLocation) {
        this.clickMarker = L.marker([this.initialLocation.latitude, this.initialLocation.longitude]).addTo(this.map);
        // Only center map on initial load, not on subsequent updates
        if (changes['initialLocation'].firstChange) {
          this.map.setView([this.initialLocation.latitude, this.initialLocation.longitude], 13);
        }
      }
    }
  }

  private addMarkers(): void {
    // Ukloni sve stare markere
    this.displayedMarkers.forEach(marker => this.map.removeLayer(marker));
    this.displayedMarkers = [];

    const markerBounds = L.latLngBounds([]);
    let hasMarkers = false;

    if (this.markers && this.markers.length > 0) {
      this.markers.forEach(m => {
        const marker = L.marker([m.location.latitude, m.location.longitude])
          .addTo(this.map)
          .bindPopup(`<b>${m.name}</b><br>${m.description}`);
        this.displayedMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
        hasMarkers = true;
      });
    }

    if (this.keyPoints && this.keyPoints.length > 0) {
      this.keyPoints.forEach(kp => {
        const marker = L.marker([kp.location.latitude, kp.location.longitude], {
          icon: L.icon({ 
            iconUrl: 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-icon.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41]
          })
        })
        .addTo(this.map)
        .bindPopup(`<b>${kp.name}</b><br>${kp.description}`);
        this.displayedMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
        hasMarkers = true;
      });
    }

    if (this.facilities && this.facilities.length > 0) {
      this.facilities.forEach(f => {
        const typeName = FacilityType[f.type]; 
        const marker = L.marker([f.latitude, f.longitude], {
          icon: L.icon({ iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png', iconSize: [25, 41] }) 
        })
        .addTo(this.map)
        .bindPopup(`<b>${f.name}</b><br>${typeName}`);
        this.displayedMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
        hasMarkers = true;
      });
    }

    // Samo u location picker modu ne centriramo mapu ponovo
    if (hasMarkers && !this.isLocationPicker) {
      this.map.fitBounds(markerBounds, { padding: [50, 50] });
    }
  }

  updateMarkerPosition(location: {latitude: number, longitude: number}): void {
    if (!this.map || !this.isLocationPicker) return;
    
    if (this.clickMarker) {
      this.map.removeLayer(this.clickMarker);
    }
    
    this.clickMarker = L.marker([location.latitude, location.longitude]).addTo(this.map);
    // Don't change zoom level, just update marker position without panning
  }

  private setRoute(): void {
    if (!this.originMarker || !this.destinationMarker) return;
    this.map.removeLayer(this.originMarker);
    const start = this.originMarker.getLatLng();
    const end = this.destinationMarker.getLatLng();

    if (this.routeControl) this.map.removeControl(this.routeControl);

    this.routeControl = L.Routing.control({
      waypoints: [start, end],
      router: L.routing.mapbox('pk.eyJ1IjoiaWthYmljIiwiYSI6ImNtaWcyc3Z0cjAydzUzY3IxemdqYTEyd3IifQ.PS6_DkLHMjm3_C65DbZTuw', {profile: 'mapbox/walking'})
    }).addTo(this.map);

    this.routeControl.on('routesfound', (e: any) => {
      var routes = e.routes;
      var summary = routes[0].summary;
      alert('Total distance is ' + summary.totalDistance / 1000 + ' km and total time is ' + Math.round(summary.totalTime % 3600 / 60) + ' minutes');
    });
  }

  resetRoute(): void {
    if (this.originMarker) {
      this.map.removeLayer(this.originMarker);
      this.originMarker = null;
    }

    if (this.destinationMarker) {
      this.map.removeLayer(this.destinationMarker);
      this.destinationMarker = null;
    }

    if (this.routeControl) {
      this.map.removeControl(this.routeControl);
      this.routeControl = null;
    }
  }
}
