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
import { KeypointInfo } from 'src/app/feature-modules/tour-execution/model/keypoint-info.model';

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
  private nextKeypointMarker?: L.Marker;
  private userLocationMarker?: L.Marker;
  private sessionLine?: L.Polyline;


  @Input() markers: Monument[] = [];
  @Input() facilities: Facility[] = [];
  @Input() isLocationPicker: boolean = false;
  @Input() initialLocation?: {latitude: number, longitude: number};
  @Output() locationSelected = new EventEmitter<{latitude: number, longitude: number}>();
  @Input() nextKeypoint?: { latitude: number, longitude: number };
  @Output() userMoved = new EventEmitter<{ latitude: number, longitude: number }>();
  @Output() keypointClicked = new EventEmitter<KeypointInfo>();
  @Input() isTourExecution: boolean = false;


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
    const { lat, lng } = e.latlng;

    // admin deo
    if (this.isLocationPicker) {
      if (this.clickMarker) {
        this.map.removeLayer(this.clickMarker);
      }
      this.clickMarker = L.marker([lat, lng]).addTo(this.map);
      this.locationSelected.emit({ latitude: lat, longitude: lng });
      return;  
    }

    // tour execution deo
    if (this.isTourExecution) {

      this.userMoved.emit({ latitude: lat, longitude: lng });

      if (this.userLocationMarker) {
        this.map.removeLayer(this.userLocationMarker);
      }

      this.resetUserRoute();
      this.userLocationMarker = L.marker([lat, lng]).addTo(this.map);
     
      const position: Position = {
        touristId: this.touristId,
        latitude: lat,
        longitude: lng
      };
      this.positionService.upsertPosition(position);

      return; 
    }

    // default mode
  });
}


  ngOnChanges(changes: SimpleChanges): void {
    if (this.map && (changes['markers'] || changes['facilities'])) {
      this.addMarkers();
    }

    if (changes['initialLocation'] && this.map && this.isLocationPicker) {
      if (this.clickMarker) {
        this.map.removeLayer(this.clickMarker);
        this.clickMarker = undefined;
      }

      if (this.initialLocation) {
        this.clickMarker = L.marker([this.initialLocation.latitude, this.initialLocation.longitude]).addTo(this.map);
        this.map.setView([this.initialLocation.latitude, this.initialLocation.longitude], 13);
      }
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
        markerBounds.extend(marker.getLatLng());
      });
    }

    this.map.fitBounds(markerBounds, { padding: [50, 50] });
  }

  updateMarkerPosition(location: {latitude: number, longitude: number}): void {
    if (!this.map || !this.isLocationPicker) return;
    
    if (this.clickMarker) {
      this.map.removeLayer(this.clickMarker);
    }
    
    this.clickMarker = L.marker([location.latitude, location.longitude]).addTo(this.map);
    this.map.setView([location.latitude, location.longitude], 13);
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
      //alert('Total distance is ' + summary.totalDistance / 1000 + ' km and total time is ' + Math.round(summary.totalTime % 3600 / 60) + ' minutes');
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

  public showNextKeypoint(location: { 
    id: number, 
    name: string, 
    description: string, 
    location: { latitude: number, longitude: number },
    image?: string | null,
    secret?: string | null,
    position: number
    }): void {
    if (this.nextKeypointMarker) {
      this.map.removeLayer(this.nextKeypointMarker);
    }

    this.nextKeypointMarker = L.marker([location.location.latitude, location.location.longitude], {
      icon: L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
        iconSize: [35, 50]
      })
    }).addTo(this.map).bindPopup(`<b>${location.name ?? 'Keypoint'}</b>`).on('click', () => {
      
      this.keypointClicked.emit({
        id: location.id,
        name: location.name,
        description: location.description,
        location: location.location,
        image: location.image ?? null,
        secret: location.secret ?? null,
        position: location.position
      });
    });
     if (this.userLocationMarker) {
       this.fitUserAndKeypointView(
       { latitude: this.userLocationMarker.getLatLng().lat, longitude: this.userLocationMarker.getLatLng().lng },
       { latitude: location.location.latitude, longitude: location.location.longitude }
       );
     } else {
  
    this.map.setView([location.location.latitude, location.location.longitude], 15);
}
    
  }


  public drawLineBetween(user: { latitude: number; longitude: number }, keypoint: { latitude: number; longitude: number }): void {
    if (!this.map) return;

    if (this.sessionLine) {
      this.map.removeLayer(this.sessionLine);
      this.sessionLine = undefined;
    }
    if (this.routeControl) {
      this.map.removeControl(this.routeControl);
      this.routeControl = null;
    }

    const latlngs: [number, number][] = [[user.latitude, user.longitude],[keypoint.latitude, keypoint.longitude]];
    this.sessionLine = L.polyline(latlngs, { weight: 4, color: '#3b82f6', opacity: 0.8 }).addTo(this.map);
    this.routeControl = L.Routing.control({ waypoints: [L.latLng(user.latitude, user.longitude), L.latLng(keypoint.latitude, keypoint.longitude)],
      lineOptions: { styles: [], extendToWaypoints: false, missingRouteTolerance: 0 },
      // @ts-ignore
      createMarker: () => null,  addWaypoints: false, routeWhileDragging: false, show: true, collapsible: true}).addTo(this.map);
    const bounds = L.latLngBounds(latlngs);
    this.map.fitBounds(bounds.pad(0.2));
  }

  private resetUserRoute(): void {
    if (this.userLocationMarker) {
      this.map.removeLayer(this.userLocationMarker);
      this.userLocationMarker = undefined;
    }

    if (this.sessionLine) {
      this.map.removeLayer(this.sessionLine);
      this.sessionLine = undefined;
    }

    if (this.routeControl) {
      this.map.removeControl(this.routeControl);
      this.routeControl = null;
    }
  }
   
  private fitUserAndKeypointView(user: { latitude: number; longitude: number } | undefined, key: { latitude: number; longitude: number } | undefined): void {
    if (!this.map || !user || !key) return;

    const latlngs: [number, number][] = [[user.latitude, user.longitude], [key.latitude, key.longitude]];

    const bounds = L.latLngBounds(latlngs);
    this.map.fitBounds(bounds.pad(0.2), { animate: true });
  }

}
