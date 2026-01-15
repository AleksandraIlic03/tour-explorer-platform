import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { KeyPoint } from 'src/app/feature-modules/tour-authoring/models/key-point.model';
import { TourSearchService } from './services/tour-search.service';
import { TourSearchStateService } from './services/tour-search-state.service';
import { TourSearchHistory } from './models/tour-search-history.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { TourAuthoringService } from 'src/app/feature-modules/tour-authoring/services/tour-authoring.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-tour-search',
  templateUrl: './tour-search.component.html',
  styleUrls: ['./tour-search.component.css']
})
export class TourSearchComponent implements OnInit {

  selectedLocation: { latitude: number; longitude: number } | null = null;
  tours: Tour[] = [];
  totalCount: number = 0;
  isLoading: boolean = false;
  errorMessage: string = '';
  hasSearched: boolean = false;
  availableTags: string[] = [];
  tourDistanceMap: Map<number, number> = new Map();
  tourNearestKeyPointMap: Map<number, KeyPoint> = new Map();
  searchHistory: TourSearchHistory[] = [];
  groupedHistory: { [key: string]: TourSearchHistory[] } = {};
  showHistory: boolean = false;
  touristId: number | null = null;
  showSaveDialog: boolean = false;
  searchName: string = '';
  historyLimit: number = 20;

  searchForm: FormGroup;

  constructor(
    private tourSearchService: TourSearchService,
    private tourAuthoringService: TourAuthoringService,
    private stateService: TourSearchStateService,
    private authService: AuthService
  ) {
    this.searchForm = new FormGroup({
      distance: new FormControl('', [
        Validators.required,
        Validators.min(0.1)
      ]),
      difficulty: new FormControl(''),
      priceMin: new FormControl('', [Validators.min(0)]),
      priceMax: new FormControl('', [Validators.min(0)]),
      tags: new FormControl([]),
      sortBy: new FormControl('')
    });
  }

  ngOnInit(): void {
    this.loadAvailableTags();
    this.restoreState();
    this.loadTouristId();
    this.loadSearchHistory();
  }

  private loadTouristId(): void {
    const user = this.authService.user$.value;
    if (user && user.id) {
      this.touristId = user.id;
    }
  }

  private restoreState(): void {
    const state = this.stateService.getState();
    
    if (state.hasSearched && state.tours.length > 0) {
      this.selectedLocation = state.selectedLocation;
      this.tours = state.tours;
      this.totalCount = state.totalCount;
      this.hasSearched = state.hasSearched;
      
      this.tourDistanceMap = new Map(Object.entries(state.tourDistanceMap).map(([k, v]) => [Number(k), v]));
      this.tourNearestKeyPointMap = new Map(Object.entries(state.tourNearestKeyPointMap).map(([k, v]) => [Number(k), v]));

      if (state.searchFormValues.distance !== null) {
        this.searchForm.get('distance')?.setValue(state.searchFormValues.distance);
      }
      if (state.searchFormValues.difficulty) {
        this.searchForm.get('difficulty')?.setValue(state.searchFormValues.difficulty);
      }
      if (state.searchFormValues.priceMin !== null) {
        this.searchForm.get('priceMin')?.setValue(state.searchFormValues.priceMin);
      }
      if (state.searchFormValues.priceMax !== null) {
        this.searchForm.get('priceMax')?.setValue(state.searchFormValues.priceMax);
      }
      if (state.searchFormValues.tags.length > 0) {
        this.searchForm.get('tags')?.setValue(state.searchFormValues.tags);
      }
      if (state.searchFormValues.sortBy) {
        this.searchForm.get('sortBy')?.setValue(state.searchFormValues.sortBy);
      }
    }
  }

  loadAvailableTags(): void {
    this.tourAuthoringService.getTourTags().subscribe({
      next: (tags) => {
        this.availableTags = tags;
      },
      error: () => {
        this.availableTags = [];
      }
    });
  }

  onTagToggle(tag: string, event: any): void {
    const tags = this.searchForm.get('tags')?.value || [];
    if (event.target.checked) {
      if (!tags.includes(tag)) {
        tags.push(tag);
      }
    } else {
      const index = tags.indexOf(tag);
      if (index > -1) {
        tags.splice(index, 1);
      }
    }
    this.searchForm.get('tags')?.setValue(tags);
  }

  isTagSelected(tag: string): boolean {
    const tags = this.searchForm.get('tags')?.value || [];
    return tags.includes(tag);
  }

  onLocationSelected(location: { latitude: number; longitude: number }): void {
    this.selectedLocation = location;
    this.errorMessage = '';
  }

  onSearch(): void {
    if (!this.validateInputs()) {
      return;
    }

    const distance = this.searchForm.get('distance')?.value;
    const difficulty = this.searchForm.get('difficulty')?.value || undefined;
    const priceMin = this.searchForm.get('priceMin')?.value || undefined;
    const priceMax = this.searchForm.get('priceMax')?.value || undefined;
    const tags = this.searchForm.get('tags')?.value || [];
    const sortBy = this.searchForm.get('sortBy')?.value || undefined;

    this.isLoading = true;
    this.errorMessage = '';
    this.hasSearched = true;

    this.tourSearchService.searchTours(
      this.selectedLocation!.latitude,
      this.selectedLocation!.longitude,
      distance,
      1,
      10,
      difficulty,
      priceMin,
      priceMax,
      tags.length > 0 ? tags : undefined,
      sortBy
    ).subscribe({
      next: (result: PagedResults<Tour>) => {
        this.tours = result.results;
        this.totalCount = result.totalCount;
        this.calculateDistancesAndNearestKeyPoints();
        this.isLoading = false;
        this.saveState();
        this.saveSearchToHistory(false);
      },
      error: (err) => {
        if (err.status === 400) {
          this.errorMessage = 'Invalid search parameters. Please check your input and try again.';
        } else if (err.status === 401) {
          this.errorMessage = 'You need to be logged in to search for tours.';
        } else if (err.status === 404) {
          this.errorMessage = 'Search service is currently unavailable. Please try again later.';
        } else if (err.status === 500) {
          this.errorMessage = 'Server error occurred. Please try again later.';
        } else if (err.status === 0 || err.message?.includes('Network')) {
          this.errorMessage = 'Network error. Please check your connection and try again.';
        } else if (err.name === 'TimeoutError' || err.message?.includes('timeout')) {
          this.errorMessage = 'Request timed out. Please try again.';
        } else {
          this.errorMessage = 'Error searching for tours. Please try again.';
        }
        this.tours = [];
        this.totalCount = 0;
        this.isLoading = false;
        console.error('Search error:', err);
      }
    });
  }

  private validateInputs(): boolean {
    if (!this.selectedLocation) {
      this.errorMessage = 'Please select a location on the map.';
      return false;
    }

    if (this.searchForm.invalid) {
      if (this.searchForm.get('distance')?.hasError('required')) {
        this.errorMessage = 'Distance is required.';
      } else if (this.searchForm.get('distance')?.hasError('min')) {
        this.errorMessage = 'Distance must be at least 0.1 km.';
      } else if (this.searchForm.get('priceMin')?.hasError('min') || this.searchForm.get('priceMax')?.hasError('min')) {
        this.errorMessage = 'Price cannot be negative.';
      } else {
        this.errorMessage = 'Please enter valid search criteria.';
      }
      return false;
    }

    const priceMin = this.searchForm.get('priceMin')?.value;
    const priceMax = this.searchForm.get('priceMax')?.value;

    if (priceMin !== null && priceMin !== '' && priceMax !== null && priceMax !== '' && priceMin > priceMax) {
      this.errorMessage = 'Minimum price cannot be greater than maximum price.';
      return false;
    }

    return true;
  }

  private calculateDistancesAndNearestKeyPoints(): void {
    if (!this.selectedLocation) return;

    this.tourDistanceMap.clear();
    this.tourNearestKeyPointMap.clear();

    this.tours.forEach(tour => {
      if (!tour.keyPoints || tour.keyPoints.length === 0) {
        return;
      }

      let nearestKeyPoint: KeyPoint | null = null;
      let minDistance = Infinity;

      tour.keyPoints.forEach(keyPoint => {
        const distance = this.calculateDistance(
          this.selectedLocation!.latitude,
          this.selectedLocation!.longitude,
          keyPoint.location.latitude,
          keyPoint.location.longitude
        );

        if (distance < minDistance) {
          minDistance = distance;
          nearestKeyPoint = keyPoint;
        }
      });

      if (nearestKeyPoint && tour.id) {
        this.tourDistanceMap.set(tour.id, minDistance);
        this.tourNearestKeyPointMap.set(tour.id, nearestKeyPoint);
      }
    });
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  getTourDistance(tourId: number | undefined): number | null {
    if (!tourId) return null;
    return this.tourDistanceMap.get(tourId) || null;
  }

  getNearestKeyPoint(tourId: number | undefined): KeyPoint | null {
    if (!tourId) return null;
    return this.tourNearestKeyPointMap.get(tourId) || null;
  }

  get tourMarkers(): KeyPoint[] {
    const markers: KeyPoint[] = [];
    this.tourNearestKeyPointMap.forEach((keyPoint, tourId) => {
      const tour = this.tours.find(t => t.id === tourId);
      if (tour) {
        const distance = this.getTourDistance(tourId);
        const markerKeyPoint: KeyPoint = {
          ...keyPoint,
          name: tour.name,
          description: `${keyPoint.name}<br>Price: $${tour.price}<br>Difficulty: ${tour.difficulty}${distance !== null ? `<br>Distance: ${distance.toFixed(1)} km` : ''}`
        };
        markers.push(markerKeyPoint);
      }
    });
    return markers;
  }

  private saveState(): void {
    const distanceMapObj: { [key: number]: number } = {};
    this.tourDistanceMap.forEach((value, key) => {
      distanceMapObj[key] = value;
    });

    const keyPointMapObj: { [key: number]: KeyPoint } = {};
    this.tourNearestKeyPointMap.forEach((value, key) => {
      keyPointMapObj[key] = value;
    });

    this.stateService.setState({
      selectedLocation: this.selectedLocation,
      tours: this.tours,
      totalCount: this.totalCount,
      hasSearched: this.hasSearched,
      searchFormValues: {
        distance: this.searchForm.get('distance')?.value || null,
        difficulty: this.searchForm.get('difficulty')?.value || null,
        priceMin: this.searchForm.get('priceMin')?.value || null,
        priceMax: this.searchForm.get('priceMax')?.value || null,
        tags: this.searchForm.get('tags')?.value || [],
        sortBy: this.searchForm.get('sortBy')?.value || null
      },
      tourDistanceMap: distanceMapObj,
      tourNearestKeyPointMap: keyPointMapObj
    });
  }

  loadSearchHistory(): void {
    if (!this.touristId) return;

    this.tourSearchService.getSearchHistory(this.touristId).subscribe({
      next: (history) => {
        this.searchHistory = history.slice(0, this.historyLimit);
        this.groupHistoryByDate();
      },
      error: (err) => {
        console.error('Error loading search history:', err);
      }
    });
  }

  groupHistoryByDate(): void {
    this.groupedHistory = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    this.searchHistory.forEach(item => {
      if (!item.searchDate) return;
      const itemDate = new Date(item.searchDate);
      itemDate.setHours(0, 0, 0, 0);

      let groupKey: string;
      if (itemDate.getTime() === today.getTime()) {
        groupKey = 'Today';
      } else if (itemDate.getTime() === yesterday.getTime()) {
        groupKey = 'Yesterday';
      } else if (itemDate.getTime() >= weekAgo.getTime()) {
        groupKey = 'This week';
      } else {
        groupKey = 'Older';
      }

      if (!this.groupedHistory[groupKey]) {
        this.groupedHistory[groupKey] = [];
      }
      this.groupedHistory[groupKey].push(item);
    });
  }

  getGroupedHistoryKeys(): string[] {
    const order = ['Today', 'Yesterday', 'This week', 'Older'];
    return order.filter(key => this.groupedHistory[key] && this.groupedHistory[key].length > 0);
  }

  saveSearchToHistory(showDialog: boolean = false): void {
    if (!this.touristId || !this.selectedLocation) return;

    if (showDialog) {
      this.showSaveDialog = true;
      return;
    }

    this.saveSearchHistoryItem();
  }

  saveSearchHistoryItem(): void {
    if (!this.touristId || !this.selectedLocation) return;

    const historyItem: TourSearchHistory = {
      touristId: this.touristId,
      latitude: this.selectedLocation.latitude,
      longitude: this.selectedLocation.longitude,
      distance: this.searchForm.get('distance')?.value,
      difficulty: this.searchForm.get('difficulty')?.value || null,
      priceMin: this.searchForm.get('priceMin')?.value || null,
      priceMax: this.searchForm.get('priceMax')?.value || null,
      tags: this.searchForm.get('tags')?.value || [],
      sortBy: this.searchForm.get('sortBy')?.value || null,
      name: this.searchName.trim() || undefined
    };

    this.tourSearchService.saveSearchHistory(historyItem).subscribe({
      next: () => {
        this.loadSearchHistory();
        this.searchName = '';
        this.showSaveDialog = false;
      },
      error: (err) => {
        console.error('Error saving search history:', err);
      }
    });
  }

  cancelSaveDialog(): void {
    this.showSaveDialog = false;
    this.searchName = '';
  }

  deleteSearchHistory(id: number): void {
    this.tourSearchService.deleteSearchHistory(id).subscribe({
      next: () => {
        this.loadSearchHistory();
      },
      error: (err) => {
        console.error('Error deleting search history:', err);
      }
    });
  }

  deleteAllSearchHistory(): void {
    if (!this.touristId) return;
    if (!confirm('Are you sure you want to delete all search history?')) return;

    this.tourSearchService.deleteAllSearchHistory(this.touristId).subscribe({
      next: () => {
        this.loadSearchHistory();
      },
      error: (err) => {
        console.error('Error deleting all search history:', err);
      }
    });
  }

  exportSearchHistory(): void {
    if (this.searchHistory.length === 0) return;

    const csvContent = this.convertHistoryToCSV(this.searchHistory);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `tour-search-history-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  private convertHistoryToCSV(history: TourSearchHistory[]): string {
    const headers = ['Name', 'Date', 'Distance (km)', 'Difficulty', 'Price Min', 'Price Max', 'Tags', 'Sort By', 'Latitude', 'Longitude'];
    const rows = history.map(item => [
      item.name || '',
      item.searchDate || '',
      item.distance?.toString() || '',
      item.difficulty || '',
      item.priceMin?.toString() || '',
      item.priceMax?.toString() || '',
      item.tags?.join('; ') || '',
      item.sortBy || '',
      item.latitude?.toString() || '',
      item.longitude?.toString() || ''
    ]);

    return [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
  }

  loadSearchFromHistory(history: TourSearchHistory): void {
    this.selectedLocation = {
      latitude: history.latitude,
      longitude: history.longitude
    };

    this.searchForm.get('distance')?.setValue(history.distance);
    this.searchForm.get('difficulty')?.setValue(history.difficulty || '');
    this.searchForm.get('priceMin')?.setValue(history.priceMin || '');
    this.searchForm.get('priceMax')?.setValue(history.priceMax || '');
    this.searchForm.get('tags')?.setValue(history.tags || []);
    this.searchForm.get('sortBy')?.setValue(history.sortBy || '');

    this.onSearch();
    this.showHistory = false;
  }

  toggleHistory(): void {
    this.showHistory = !this.showHistory;
    if (this.showHistory) {
      this.loadSearchHistory();
    }
  }

  formatSearchHistoryDate(dateString: string | undefined): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const searchDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diffTime = today.getTime() - searchDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }

  getSearchHistorySummary(history: TourSearchHistory): string {
    const parts: string[] = [];
    if (history.distance) parts.push(`${history.distance}km`);
    if (history.difficulty) parts.push(history.difficulty);
    if (history.priceMin || history.priceMax) {
      const priceRange = `${history.priceMin || 0}-${history.priceMax || '∞'}`;
      parts.push(`$${priceRange}`);
    }
    if (history.tags && history.tags.length > 0) {
      parts.push(`${history.tags.length} tag(s)`);
    }
    return parts.join(' • ') || 'Basic search';
  }
}

