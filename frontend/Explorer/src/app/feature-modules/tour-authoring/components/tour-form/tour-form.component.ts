import { Component, EventEmitter, Input, OnChanges, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Tour, TourDifficulty, TourStatus } from '../../models/tour.model';
import { TourAuthoringService } from '../../services/tour-authoring.service';
import { CreateKeyPointDto, KeyPoint } from '../../models/key-point.model';
import { MapComponent } from 'src/app/shared/map/map.component';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { Equipment } from 'src/app/feature-modules/administration/models/equipment.model';
import { TourRequest } from 'src/app/feature-modules/tour-request/model/tour-request.model';

@Component({
  selector: 'xp-tour-form',
  templateUrl: './tour-form.component.html',
  styleUrls: ['./tour-form.component.css']
})
export class TourFormComponent implements OnChanges {

  @Output() tourUpdated = new EventEmitter<Tour>();
  @Input() tour?: Tour;
  @Input() shouldEdit: boolean = false;
  @Input() authorId: number;
  @Input() requestPrefill?: TourRequest;

  difficulties = ["Easy", "Medium", "Hard"];
  statuses = ["Draft", "Published", "Archived"];
  tags: string[] = [];

  // Key Points management
  keyPoints: KeyPoint[] = [];
  showKeyPointForm: boolean = false;
  editingKeyPoint?: KeyPoint;
  selectedTabIndex: number = 0;
  showRoute: boolean = false;
  allEquipment: Equipment[] = [];
  selectedEquipmentIds: number[] = [];
  @ViewChild(MapComponent) routeMapComponent?: MapComponent;

  constructor(
    private service: TourAuthoringService,
    private toastService: ToastService
  ) {
  }

  ngOnChanges(): void {
    if (this.shouldEdit && this.tour) {
      const walkingDuration = this.tour.durations?.find(d => d.transportType === 'Walking')?.durationMinutes || null;
      const bicycleDuration = this.tour.durations?.find(d => d.transportType === 'Bicycle')?.durationMinutes || null;
      const carDuration = this.tour.durations?.find(d => d.transportType === 'Car')?.durationMinutes || null;

      this.tourForm.patchValue({
        ...this.tour,
        durationWalking: walkingDuration,
        durationBicycle: bicycleDuration,
        durationCar: carDuration
      });

      if (this.tour.thumbnailPath) {
        this.thumbnailPreview = this.service.getThumbnailUrl(this.tour.id!, this.tour.thumbnailPath);
      }
      
      this.keyPoints = this.tour.keyPoints ? [...this.tour.keyPoints].sort((a, b) => a.position - b.position) : [];

      this.selectedEquipmentIds = this.tour.requiredEquipmentIds
        ? [...this.tour.requiredEquipmentIds]
        : [];
      if (this.allEquipment.length === 0) {
        this.loadEquipment();
      }

    } else {
      // Kreiranje nove ture (shouldEdit = false)
      this.tourForm.reset({
        name: '',
        description: '',
        difficulty: null,
        tags: [],
        price: 0,
        status: 'Draft',
        durationWalking: null,
        durationBicycle: null,
        durationCar: null
      });

      // PREFILL iz TourRequest-a
      if (!this.shouldEdit && this.requestPrefill) {
        this.tourForm.patchValue({
          description: this.requestPrefill.description || '',
          difficulty: this.requestPrefill.difficulty as any || null,
          tags: this.requestPrefill.tags || []
          // Ako želiš, možeš i:
          // price: this.requestPrefill.maxPrice
        });
      }

      this.keyPoints = [];
      this.selectedEquipmentIds = [];
    }

    this.editingKeyPoint = undefined;
    this.showKeyPointForm = false;
  }

  private loadEquipment(): void {
    this.service.getAllEquipment().subscribe({
      next: (res) => {
        this.allEquipment = res.results;
      },
      error: () => {
        this.toastService.error('Failed to load equipment list');
      }
    });
  }

  tourForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    difficulty: new FormControl<TourDifficulty | null>(null, [Validators.required]),
    tags: new FormControl<string[]>([]),
    price: new FormControl(0.0, [Validators.required]),
    status: new FormControl<TourStatus>('Draft'),
    durationWalking: new FormControl<number | null>(null, [Validators.min(0)]),
    durationBicycle: new FormControl<number | null>(null, [Validators.min(0)]),
    durationCar: new FormControl<number | null>(null, [Validators.min(0)])
  });

  get canEditKeyPoints(): boolean {
    return this.tourForm.value.status === 'Draft';
  }

  get canEditEquipment(): boolean {
    return this.tourForm.value.status !== 'Archived';
  }

  get selectedEquipment(): Equipment[] {
    if (!this.selectedEquipmentIds || this.selectedEquipmentIds.length === 0) return [];
    const ids = this.selectedEquipmentIds;
    return this.allEquipment.filter(eq => ids.includes(eq.id ?? 0));
  }

  addTour(): void {
    if (this.tourForm.invalid) return;

    const priceFromForm = this.tourForm.value.price ?? 0;
    const price = priceFromForm || (this.requestPrefill?.maxPrice ?? 0);

    const tour: Tour = {
      name: this.tourForm.value.name || "",
      description: this.tourForm.value.description || "",
      difficulty: this.tourForm.value.difficulty || 'Easy',
      tags: this.tourForm.value.tags || [],
      price: price,
      status: 'Draft',
      authorId: this.authorId,
      keyPoints: [],
      durations: [],
      requiredEquipmentIds: []
    };

    this.service.addTour(tour).subscribe({
      next: (createdTour) => {
        this.tour = createdTour;
        
        const mappedDifficulty = typeof createdTour.difficulty === 'number' 
          ? this.difficulties[createdTour.difficulty] 
          : createdTour.difficulty;

        const mappedStatus = typeof createdTour.status === 'number'
          ? this.statuses[createdTour.status]
          : createdTour.status;

        this.tour.difficulty = mappedDifficulty as TourDifficulty;
        this.tour.status = mappedStatus as TourStatus;
        
        this.shouldEdit = true;
        this.loadEquipment();

        this.tourForm.patchValue({
          ...this.tour,
          difficulty: mappedDifficulty as TourDifficulty,
          status: mappedStatus as TourStatus
        });

        setTimeout(() => {
          this.selectedTabIndex = 1; 
        }, 0);

        this.toastService.success('Tour created! Now add your key points on the map.');
        this.tourUpdated.emit(this.tour);
      },
      error: (err) => {
        this.toastService.error('Error while creating tour.');
      }
    });
  }

  publishTour(): void {
    if (!this.tour?.id) return;

    if (this.keyPoints.length < 2) {
      this.toastService.error('You need at least 2 key points to publish a tour.');
      return;
    }

    this.service.publishTour(this.tour.id).subscribe({
      next: (publishedTour) => {
        this.tour = publishedTour;

        const mappedStatus = typeof publishedTour.status === 'number'
          ? this.statuses[publishedTour.status]
          : publishedTour.status;

        this.tour.status = mappedStatus as TourStatus;

        this.tourForm.patchValue({ status: mappedStatus as TourStatus });

        this.toastService.success('Congratulations! Your tour is now published.');
        this.tourUpdated.emit(publishedTour);
      },
      error: (err) => {
        console.error(err);
        this.toastService.error('Failed to publish tour. Make sure it has all required data.');
      }
    });
  }

  updateTour(): void {
    const durations: any[] = [];
    if (this.tourForm.value.durationWalking) {
      durations.push({ transportType: 'Walking', durationMinutes: this.tourForm.value.durationWalking });
    }
    if (this.tourForm.value.durationBicycle) {
      durations.push({ transportType: 'Bicycle', durationMinutes: this.tourForm.value.durationBicycle });
    }
    if (this.tourForm.value.durationCar) {
      durations.push({ transportType: 'Car', durationMinutes: this.tourForm.value.durationCar });
    }

    const tour: Tour = {
      name: this.tourForm.value.name || "",
      description: this.tourForm.value.description || "",
      difficulty: this.tourForm.value.difficulty || 'Easy',
      tags: this.tourForm.value.tags || [],
      price: this.tourForm.value.price || 0.0,
      status: this.tourForm.value.status || 'Draft',
      authorId: this.authorId,
      keyPoints: this.keyPoints,
      durations: durations.length > 0 ? durations : undefined
    };
    tour.id = this.tour?.id;
    this.service.updateTour(tour).subscribe({
      next: (updatedTour) => {
        this.tour = updatedTour;
        this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
        // Update form with returned values including durations
        const walkingDuration = updatedTour.durations?.find(d => d.transportType === 'Walking')?.durationMinutes || null;
        const bicycleDuration = updatedTour.durations?.find(d => d.transportType === 'Bicycle')?.durationMinutes || null;
        const carDuration = updatedTour.durations?.find(d => d.transportType === 'Car')?.durationMinutes || null;

        this.tourForm.patchValue({
          ...updatedTour,
          durationWalking: walkingDuration,
          durationBicycle: bicycleDuration,
          durationCar: carDuration
        });
        this.toastService.success('Tour was successfully updated');
        this.tourUpdated.emit(updatedTour);
      },
      error: (err) => {
        this.toastService.error('Failed to update tour. Please try again');
      }
    });
  }

  // Key Point operations
  onShowAddKeyPointForm(): void {
    // Close route view before opening form to avoid map conflicts
    if (this.showRoute) {
      this.showRoute = false;
      // Give time for the route map to be destroyed before creating a new map
      setTimeout(() => {
        this.editingKeyPoint = undefined;
        this.showKeyPointForm = true;
      }, 300);
    } else {
      this.editingKeyPoint = undefined;
      this.showKeyPointForm = true;
    }
  }

  onEditKeyPoint(keyPoint: KeyPoint): void {
    // Close route view before opening form to avoid map conflicts
    if (this.showRoute) {
      this.showRoute = false;
      // Give time for the route map to be destroyed before creating a new map
      setTimeout(() => {
        this.editingKeyPoint = keyPoint;
        this.showKeyPointForm = true;
      }, 100);
    } else {
      this.editingKeyPoint = keyPoint;
      this.showKeyPointForm = true;
    }
  }

  onKeyPointSubmitted(keyPointDto: CreateKeyPointDto): void {
    if (!this.tour?.id) {
      this.toastService.error('Please save the tour first before adding key points');
      return;
    }

    // Osiguraj da su brojevi, bez obzira na input format
    const lat = Number(keyPointDto.location.latitude);
    const lng = Number(keyPointDto.location.longitude);

    if (isNaN(lat) || isNaN(lng)) {
      this.toastService.error('Invalid coordinates format.');
      return;
    }

    keyPointDto.location.latitude = lat;
    keyPointDto.location.longitude = lng;

    if (this.editingKeyPoint && this.editingKeyPoint.id) {
      // Update existing key point
      this.service.updateKeyPoint(this.tour.id, this.editingKeyPoint.id, keyPointDto).subscribe({
        next: (updatedTour) => {
          this.tour = updatedTour;
          this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
          this.showKeyPointForm = false;
          this.editingKeyPoint = undefined;
          // Ne emitujemo tourUpdated da ostanemo na stranici za editovanje
        },
        error: () => {
          this.toastService.error('Error updating key point');
        }
      });
    } else {
      // Add new key point
      this.service.addKeyPoint(this.tour.id, keyPointDto).subscribe({
        next: (updatedTour) => {
          this.tour = updatedTour;
          this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
          this.showKeyPointForm = false;
          // Ne emitujemo tourUpdated da ostanemo na stranici za editovanje
        },
        error: () => {
          this.toastService.error('Error adding key point');
        }
      });
    }
  }

  onKeyPointFormCancelled(): void {
    this.showKeyPointForm = false;
    this.editingKeyPoint = undefined;
  }

  async onDeleteKeyPoint(keyPointId: number): Promise<void> {
    if (!this.tour?.id) return;

    if (confirm('Are you sure you want to delete this key point?')) {
      // Calculate tour length after deletion (without the deleted key point)
      let tourLength: number | null = null;
      const remainingKeyPoints = this.keyPoints.filter(kp => kp.id !== keyPointId);

      if (remainingKeyPoints.length >= 2) {
        try {
          tourLength = await this.calculateRouteLength(remainingKeyPoints);
        } catch (error) {
          tourLength = null;
        }
      }

      this.service.removeKeyPoint(this.tour.id, keyPointId, tourLength).subscribe({
        next: (updatedTour) => {
          this.tour = updatedTour;
          this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
          // Ne emitujemo tourUpdated da ostanemo na stranici za editovanje
        },
        error: () => {
          this.toastService.error('Error deleting key point');
        }
      });
    }
  }

  async onReorderKeyPoints(orderedIds: number[]): Promise<void> {
    if (!this.tour?.id) return;

    // Calculate tour length after reordering
    let tourLength: number | null = null;
    if (this.keyPoints.length >= 2) {
      try {
        // Reorder keyPoints to match new order for calculation
        const reorderedKeyPoints = orderedIds.map(id => this.keyPoints.find(kp => kp.id === id)!).filter(kp => kp);

        // Calculate route length using Leaflet directly
        tourLength = await this.calculateRouteLength(reorderedKeyPoints);
      } catch (error) {
        tourLength = null;
      }
    }

    this.service.reorderKeyPoints(this.tour.id, { orderedKeyPointIds: orderedIds, tourLength: tourLength }).subscribe({
      next: (updatedTour) => {
        this.tour = updatedTour;
        this.keyPoints = updatedTour.keyPoints ? [...updatedTour.keyPoints].sort((a, b) => a.position - b.position) : [];
        // Ne emitujemo tourUpdated da ne bismo osvježili parent komponentu i vratili se na listu
      },
      error: () => {
        this.toastService.error('Error reordering key points');
      }
    });
  }

  private calculateRouteLength(keyPoints: KeyPoint[]): Promise<number> {
    return new Promise((resolve, reject) => {
      if (!keyPoints || keyPoints.length < 2) {
        resolve(0);
        return;
      }

      // Import Leaflet dynamically to calculate route
      import('leaflet').then(L => {
        import('leaflet-routing-machine').then(() => {
          // Create waypoints from key points
          const waypoints = keyPoints.map(kp =>
            (L as any).latLng(kp.location.latitude, kp.location.longitude)
          );

          // Create temporary routing control to calculate distance
          const tempRouteControl = (L as any).Routing.control({
            waypoints: waypoints,
            router: (L as any).Routing.mapbox('pk.eyJ1IjoiaWthYmljIiwiYSI6ImNtaWcyc3Z0cjAydzUzY3IxemdqYTEyd3IifQ.PS6_DkLHMjm3_C65DbZTuw', { profile: 'mapbox/walking' }),
            show: false,
            addWaypoints: false,
            createMarker: function () { return null; }
          });

          tempRouteControl.on('routesfound', (e: any) => {
            const routes = e.routes;
            const summary = routes[0].summary;
            const totalDistanceInKm = summary.totalDistance / 1000;
            resolve(totalDistanceInKm);
          });

          tempRouteControl.on('routingerror', (e: any) => {
            reject(e);
          });

          // Need to add to a map temporarily - create hidden map
          const hiddenDiv = document.createElement('div');
          hiddenDiv.style.display = 'none';
          document.body.appendChild(hiddenDiv);

          const tempMap = (L as any).map(hiddenDiv).setView([45.2396, 19.8227], 13);
          tempRouteControl.addTo(tempMap);

          // Clean up after calculation
          setTimeout(() => {
            tempMap.remove();
            document.body.removeChild(hiddenDiv);
          }, 5000);
        });
      });
    });
  }

  onEquipmentToggle(equipment: Equipment, checked: boolean): void {
    const tourId = this.tour?.id;
    const equipmentId = equipment.id;

    if (!tourId || !equipmentId) {
      this.toastService.error('Invalid tour or equipment id');
      return;
    }

    if (!this.canEditEquipment) {
      this.toastService.error('Equipment can only be modified for tours that are not archived');
      return;
    }

    if (checked) {
      this.service.addEquipmentToTour(tourId, equipmentId).subscribe({
        next: (updatedTour) => {
          this.tour = updatedTour;
          this.selectedEquipmentIds = updatedTour.requiredEquipmentIds ?? [];
        },
        error: (err) => {
          this.toastService.error('Failed to add equipment');
        }
      });
    } else {
      this.service.removeEquipmentFromTour(tourId, equipmentId).subscribe({
        next: (updatedTour) => {
          this.tour = updatedTour;
          this.selectedEquipmentIds = updatedTour.requiredEquipmentIds ?? [];
        },
        error: (err) => {
          this.toastService.error('Failed to remove equipment');
        }
      });
    }
  }
  thumbnailPreview: string | ArrayBuffer | null = null;
  thumbnailError: string | null = null;

  onThumbnailSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.thumbnailError = null;

    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

    if (!allowedTypes.includes(file.type)) {
      this.thumbnailError = 'Invalid file type. Only JPG, JPEG, PNG are allowed.';
      this.thumbnailPreview = null;
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.thumbnailPreview = reader.result;
    };
    reader.readAsDataURL(file);

    if (this.tour?.id) {
      this.service.uploadThumbnail(this.tour.id, file).subscribe({
        next: updatedTour => {
          this.tour = updatedTour;
          this.thumbnailPreview = this.service.getThumbnailUrl(this.tour.id!, this.tour.thumbnailPath!);
        },
        error: err => {
          console.error('Failed to upload thumbnail', err);
          this.thumbnailError = 'Failed to upload thumbnail.';
        }
      });
    } else {
      this.thumbnailError = 'Please save the tour first before uploading a thumbnail.';
    }
  }


  getThumbnailUrl(): string {
    if (!this.tour || !this.tour.thumbnailPath || !this.tour.id) return '';
    return this.service.getThumbnailUrl(this.tour.id, this.tour.thumbnailPath);
  }

  toggleRoute(): void {
    this.showRoute = !this.showRoute;
  }
}
