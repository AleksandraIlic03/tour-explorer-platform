import { Component, AfterViewInit, Input, OnChanges, SimpleChanges, OnInit } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet-routing-machine';
import { Monument } from 'src/app/feature-modules/administration/model/monument.model';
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
  private originMarker: L.Marker | null = null;
  private destinationMarker: L.Marker | null = null;
  private routeControl: any = null;
  private touristId: number;

  @Input() markers: Monument[] = [];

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

      if (this.originMarker)
      {
        this.destinationMarker = L.marker([lat, lng]);
      } else
      {
        this.originMarker = L.marker([lat, lng], { draggable: true }).addTo(this.map);
        this.originMarker.on("dragend", () => this.setRoute());
      }

      const position: Position = {
        touristId: this.touristId,
        latitude: lat,
        longitude: lng
      };

      this.positionService.upsertPosition(position);
      this.setRoute();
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
