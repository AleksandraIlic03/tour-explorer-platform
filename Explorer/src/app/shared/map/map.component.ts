import { Component, AfterViewInit, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, OnDestroy } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet-routing-machine';
import { Monument } from 'src/app/feature-modules/administration/models/monument.model';
import { Facility } from 'src/app/feature-modules/administration/models/facility.model';
import { FacilityType } from 'src/app/feature-modules/administration/models/facility-type.enum';
import { MapService } from './map.service';
import { Position } from 'src/app/feature-modules/tour-map/model/position.model';
import { PositionService } from 'src/app/feature-modules/tour-map/services/position.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { KeypointInfo } from 'src/app/feature-modules/tour-execution/models/keypoint-info.model';
import { KeyPoint } from 'src/app/feature-modules/tour-authoring/models/key-point.model';
import { Challenge } from 'src/app/feature-modules/challenges/challenge.model';

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css'],
})
export class MapComponent implements OnInit, AfterViewInit, OnChanges, OnDestroy {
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

  private displayedMarkers: L.Marker[] = []; // Svi prikazani markeri (monuments, keypoints, facilities)
  private keyPointsRouteControl: any = null; // Routing control za rutu između key points

  basicIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    shadowSize: [41, 41]
  });

  keyPointIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    shadowSize: [41, 41]
  });
  
  nearbyMonumentIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    shadowSize: [41, 41]
  });
  
  nearbyFacilityIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    shadowSize: [41, 41]
  });

  userIconWithHalo = L.divIcon({
    className: 'user-marker-wrapper',
    html: `
      <div class="user-halo"></div>
      <img src="https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png" class="user-marker-img"/>`,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
  });



  @Input() markers: Monument[] = [];
  @Input() facilities: Facility[] = [];
  @Input() keyPoints: KeyPoint[] = [];
  @Input() challenges: Challenge[] = [];
  @Input() isLocationPicker: boolean = false;
  @Input() showKeyPointsRoute: boolean = false; // Da li prikazati rutu između key points
  @Input() initialLocation?: { latitude: number, longitude: number };
  @Output() locationSelected = new EventEmitter<{ latitude: number, longitude: number }>();
  @Input() nextKeypoint?: { latitude: number, longitude: number };
  @Output() userMoved = new EventEmitter<{ latitude: number, longitude: number }>();
  @Output() keypointClicked = new EventEmitter<KeypointInfo>();
  @Output() challengeClicked = new EventEmitter<Challenge>();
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

    if (this.map) {
      this.map.off();
      this.map.remove();
    }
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
      this.clickMarker = L.marker([this.initialLocation.latitude, this.initialLocation.longitude], { icon: this.basicIcon }).addTo(this.map);
    }

    this.addMarkers();
    this.registerOnClick();
    this.setRoute()
  }

  ngAfterViewInit(): void {

    L.Marker.prototype.options.icon = this.basicIcon;
    this.initMap();

    // If showKeyPointsRoute is true on init, draw the route after map initialization
    if (this.showKeyPointsRoute && this.keyPoints && this.keyPoints.length >= 2) {
      setTimeout(() => this.drawKeyPointsRoute(), 200);
    }
  }

  registerOnClick(): void {
    this.map.off('click');
    this.map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;

      // Don't allow interaction if showing key points route (read-only mode)
      if (this.showKeyPointsRoute) {
        return;
      }
      // admin deo
      if (this.isLocationPicker) {
        if (this.clickMarker) {
          this.map.removeLayer(this.clickMarker);
        }
        this.clickMarker = L.marker([lat, lng], { icon: this.basicIcon }).addTo(this.map);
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
        this.userLocationMarker = L.marker([lat, lng], { icon: this.userIconWithHalo }).addTo(this.map);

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
    if (this.map && (changes['markers'] || changes['facilities'] || changes['keyPoints'] || changes['challenges'])) {
      this.addMarkers();

      // Update route if keyPoints changed and showKeyPointsRoute is enabled
      if (changes['keyPoints'] && this.showKeyPointsRoute) {
        // Use setTimeout to ensure map is fully rendered
        setTimeout(() => this.drawKeyPointsRoute(), 100);
      }
    }

    if (changes['showKeyPointsRoute'] && this.map) {
      if (this.showKeyPointsRoute) {
        // Use setTimeout to ensure map is fully rendered
        setTimeout(() => this.drawKeyPointsRoute(), 100);
      } else {
        this.clearKeyPointsRoute();
      }
    }

    if (changes['initialLocation'] && this.map && this.isLocationPicker) {
      if (this.clickMarker) {
        this.map.removeLayer(this.clickMarker);
        this.clickMarker = undefined;
      }

      if (this.initialLocation) {
        this.clickMarker = L.marker([this.initialLocation.latitude, this.initialLocation.longitude], { icon: this.basicIcon }).addTo(this.map);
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
        // U tour execution modu koristi žutu ikonu za nearby monuments
        const icon = this.isTourExecution ? this.nearbyMonumentIcon : this.basicIcon;
        const marker = L.marker([m.location.latitude, m.location.longitude], { icon: icon })
          .addTo(this.map)
          .bindPopup(`<b>${m.name}</b><br>${m.description}`);
        this.displayedMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
        hasMarkers = true;
      });
    }

    if (this.keyPoints && this.keyPoints.length > 0) {
      this.keyPoints.forEach(kp => {
        const marker = L.marker([kp.location.latitude, kp.location.longitude], { icon: this.keyPointIcon })
          .addTo(this.map)
          .bindPopup(`<b>${kp.name}</b><br>${kp.description}`);
        this.displayedMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
        hasMarkers = true;
      });
    }

    if (this.facilities && this.facilities.length > 0) {
      this.facilities.forEach(f => {
        // U tour execution modu koristi crvenu ikonu za nearby facilities
        const icon = this.isTourExecution ? this.nearbyFacilityIcon : this.basicIcon;
        const typeName = FacilityType[f.type];
        const marker = L.marker([f.latitude, f.longitude], { icon: icon })
          .addTo(this.map)
          .bindPopup(`<b>${f.name}</b><br>${typeName}`);
        this.displayedMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
        hasMarkers = true;
      });
    }

    if (this.challenges && this.challenges.length > 0) {
      this.challenges.forEach(c => {
        const marker = L.marker([c.latitude, c.longitude], { icon: this.keyPointIcon })
          .addTo(this.map)
          .on('click', () => {
            this.challengeClicked.emit(c);
          });
        this.displayedMarkers.push(marker);
        markerBounds.extend(marker.getLatLng());
        hasMarkers = true;
      });
    }

    // Samo u location picker i tour execution modu ne centriramo mapu ponovo
    if (hasMarkers && !this.isLocationPicker && !this.isTourExecution) {
      this.map.fitBounds(markerBounds, { padding: [50, 50] });
    }
  }

  updateMarkerPosition(location: { latitude: number, longitude: number }): void {
    if (!this.map || !this.isLocationPicker) return;

    if (this.clickMarker) {
      this.map.removeLayer(this.clickMarker);
    }

    this.clickMarker = L.marker([location.latitude, location.longitude], { icon: this.basicIcon }).addTo(this.map);
    // Don't change zoom level, just update marker position without panning
  }

  private setRoute(): void {
    if (!this.originMarker || !this.destinationMarker) return;
    this.map.removeLayer(this.originMarker);
    const start = this.originMarker.getLatLng();
    const end = this.destinationMarker.getLatLng();

    if (this.routeControl) this.routeControl.setWaypoints([]);

    this.routeControl = L.Routing.control({
      waypoints: [start, end],
      router: L.Routing.mapbox('pk.eyJ1IjoiaWthYmljIiwiYSI6ImNtaWcyc3Z0cjAydzUzY3IxemdqYTEyd3IifQ.PS6_DkLHMjm3_C65DbZTuw', { profile: 'mapbox/walking' })
    }).addTo(this.map);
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
      this.routeControl.setWaypoints([]);
    }
  }

  private drawKeyPointsRoute(): void {
    // Clear existing route first
    this.clearKeyPointsRoute();

    if (!this.map || !this.keyPoints || this.keyPoints.length < 2) {
      return; // Need at least 2 key points to draw a route
    }

    // Sort key points by position
    const sortedKeyPoints = [...this.keyPoints].sort((a, b) => a.position - b.position);

    // Create waypoints array from key points
    const waypoints = sortedKeyPoints.map(kp =>
      L.latLng(kp.location.latitude, kp.location.longitude)
    );

    // Create routing control for key points route
    this.keyPointsRouteControl = L.Routing.control({
      waypoints: waypoints,
      router: L.Routing.mapbox('pk.eyJ1IjoiaWthYmljIiwiYSI6ImNtaWcyc3Z0cjAydzUzY3IxemdqYTEyd3IifQ.PS6_DkLHMjm3_C65DbZTuw', { profile: 'mapbox/walking' }),
      routeWhileDragging: false,
      addWaypoints: false,
      fitSelectedRoutes: false,
      showAlternatives: false,
      createMarker: function () { return null; } // Don't create waypoint markers, we already have our own
    } as any).addTo(this.map);
  }

  public getTourLength(newLocation?: { latitude: number, longitude: number }): Promise<number> {
    return new Promise((resolve, reject) => {
      let pointsToRoute = this.keyPoints ? [...this.keyPoints] : [];

      // If new location is provided, add it to the route calculation
      if (newLocation) {
        pointsToRoute.push({
          location: newLocation,
          position: pointsToRoute.length,
          name: '',
          description: ''
        } as KeyPoint);
      }

      if (!this.map || pointsToRoute.length < 2) {
        resolve(0);
        return;
      }

      // Sort key points by position
      const sortedKeyPoints = [...pointsToRoute].sort((a, b) => a.position - b.position);

      // Create waypoints array from key points
      const waypoints = sortedKeyPoints.map(kp =>
        L.latLng(kp.location.latitude, kp.location.longitude)
      );

      // Create temporary routing control to calculate distance
      const tempRouteControl = L.Routing.control({
        waypoints: waypoints,
        router: L.Routing.mapbox('pk.eyJ1IjoiaWthYmljIiwiYSI6ImNtaWcyc3Z0cjAydzUzY3IxemdqYTEyd3IifQ.PS6_DkLHMjm3_C65DbZTuw', { profile: 'mapbox/walking' }),
        show: false,
        addWaypoints: false,
        routeWhileDragging: false,
        fitSelectedRoutes: false, // Don't fit bounds - prevents zoom/pan animations
        createMarker: function () { return null; },
        lineOptions: {
          styles: [{ opacity: 0 }], // Make route invisible
          extendToWaypoints: false,
          missingRouteTolerance: 0
        }
      } as any);

      tempRouteControl.on('routesfound', (e: any) => {
        const routes = e.routes;
        const summary = routes[0].summary;
        const totalDistanceInKm = summary.totalDistance / 1000;

        // Remove temporary control safely
        try {
          tempRouteControl.setWaypoints([]);
          if (this.map) {
            this.map.removeControl(tempRouteControl);
          }
        } catch (error) {
          console.warn('Error removing temp route control:', error);
        }

        resolve(totalDistanceInKm);
      });

      tempRouteControl.on('routingerror', (e: any) => {
        try {
          tempRouteControl.setWaypoints([]);
          if (this.map) {
            this.map.removeControl(tempRouteControl);
          }
        } catch (error) {
          console.warn('Error removing temp route control on error:', error);
        }
        reject(e);
      });

      // Add to map temporarily to trigger route calculation
      try {
        tempRouteControl.addTo(this.map);
      } catch (error) {
        reject(error);
      }
    });
  }

  private clearKeyPointsRoute(): void {
    if (this.keyPointsRouteControl) {
      this.keyPointsRouteControl.setWaypoints([]);
    }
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
      this.routeControl.setWaypoints([]);
    }
  }

  // pomocne funkcije za tour execution funkcionalnost 
  private setNextKeypointMarker(keypoint: any): void {
    if (!this.map) return;

    if (this.nextKeypointMarker) {
      this.nextKeypointMarker.setLatLng([keypoint.location.latitude, keypoint.location.longitude]);
      this.nextKeypointMarker.off('click');
    } else {
      this.nextKeypointMarker = L.marker([keypoint.location.latitude, keypoint.location.longitude], { icon: this.basicIcon })
        .addTo(this.map);
    }

    this.nextKeypointMarker.on('click', () => { this.keypointClicked.emit(keypoint); });
  }

  private setUserMarker(user: { latitude: number, longitude: number } | undefined): void {
    if (!user || !this.map) return;

    if (this.userLocationMarker) {
      this.userLocationMarker.setLatLng([user.latitude, user.longitude]);
    } else {
      this.userLocationMarker = L.marker([user.latitude, user.longitude], { icon: this.userIconWithHalo }).addTo(this.map);
    }
  }

  private drawLine(user: { latitude: number, longitude: number }, keypoint: { latitude: number, longitude: number }): void {
    if (!this.map) return;

    const latlngs: [number, number][] = [
      [user.latitude, user.longitude],
      [keypoint.latitude, keypoint.longitude]
    ];

    if (this.sessionLine) {
      this.sessionLine.setLatLngs(latlngs);
    } else {
      this.sessionLine = L.polyline(latlngs, { weight: 4, color: '#3b82f6', opacity: 0 }).addTo(this.map);
    }
  }

  private setTourRoute(user: { latitude: number, longitude: number }, keypoint: { latitude: number, longitude: number }): void {
    if (!this.map) return;

    if (this.routeControl) {
      this.map.removeControl(this.routeControl);
      this.routeControl.setWaypoints([]);
    }

    this.routeControl = L.Routing.control({
      waypoints: [L.latLng(user.latitude, user.longitude), L.latLng(keypoint.latitude, keypoint.longitude)],
      router: L.Routing.mapbox('pk.eyJ1IjoiaWthYmljIiwiYSI6ImNtaWcyc3Z0cjAydzUzY3IxemdqYTEyd3IifQ.PS6_DkLHMjm3_C65DbZTuw', { profile: 'mapbox/walking' }),
      lineOptions: { styles: [{ color: '#3b82f6', weight: 4, opacity: 0.8 }], extendToWaypoints: true, missingRouteTolerance: 0 },
      // @ts-ignore
      createMarker: () => null,
      addWaypoints: false,
      routeWhileDragging: false,
      fitSelectedRoutes: true
    }).addTo(this.map);
  }

  private fitMap(user: { latitude: number, longitude: number }, keypoint: { latitude: number, longitude: number }): void {
    if (!this.map) return;

    const latlngs: [number, number][] = [
      [user.latitude, user.longitude],
      [keypoint.latitude, keypoint.longitude]
    ];
    const bounds = L.latLngBounds(latlngs);
    this.map.fitBounds(bounds.pad(0.2), { animate: true });
  }

  // glavna funkcija
  public updateRoute(user: { latitude: number, longitude: number } | undefined, keypoint: any): void {
    this.setNextKeypointMarker(keypoint);

    if (user) {
      this.setUserMarker(user);
      this.drawLine(user, keypoint.location);
      this.setTourRoute(user, keypoint.location);
      this.fitMap(user, keypoint.location);
    } else {
      this.map.setView([keypoint.location.latitude, keypoint.location.longitude], 15);
    }
  }

  // Method to pan and zoom to a specific location
  public panToLocation(latitude: number, longitude: number, zoom: number = 18): void {
    if (!this.map) return;
    this.map.setView([latitude, longitude], zoom, { animate: true });
  }

  ngOnDestroy(): void {
    // Clean up map instance and controls when component is destroyed
    if (this.routeControl) {
      try {
        this.routeControl.setWaypoints([]);
      } catch (e) {
        console.warn('Error clearing route control:', e);
      }
    }

    if (this.keyPointsRouteControl) {
      try {
        this.keyPointsRouteControl.setWaypoints([]);
      } catch (e) {
        console.warn('Error clearing key points route control:', e);
      }
    }

    if (this.map) {
      try {
        this.map.off();
        this.map.remove();
        this.map = null;
      } catch (e) {
        console.warn('Error removing map:', e);
      }
    }
  }
} 