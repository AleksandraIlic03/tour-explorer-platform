import { Component, ElementRef, forwardRef, Input, OnInit, ViewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormControl } from '@angular/forms';
import { Observable, map, startWith, switchMap } from 'rxjs';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { TourAuthoringService } from '../../services/tour-authoring.service';
import { Tour } from '../../models/tour.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourSaleService } from '../../services/tour-sales.service';

@Component({
  selector: 'xp-tour-selector',
  templateUrl: './tour-selector.component.html',
  styleUrls: ['./tour-selector.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TourSelectorComponent),
      multi: true
    }
  ]
})
export class TourSelectorComponent implements OnInit, ControlValueAccessor {
  @ViewChild('tourInput') tourInput!: ElementRef<HTMLInputElement>;
  @Input() parentControl!: FormControl;

  authorId: number;
  tours: Tour[] = [];
  selectedTours: Tour[] = [];

  tourForm = new FormControl('');
  filteredTours!: Observable<Tour[]>;

  separatorKeys = [13, 188]; // enter, comma

  private onChange = (value: any) => {};
  private onTouched = () => {};

  constructor(private service: TourAuthoringService, private authService: AuthService, private saleService: TourSaleService) { }

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;
    this.service.getToursByAuthor(this.authorId).pipe(
      switchMap(toursResponse => {
        this.tours = toursResponse.results.filter(t => t.status === 'Published');
        return this.saleService.getSalesByAuthor(this.authorId, true);
      })
    ).subscribe({
      next: sales => {
        this.tours = this.tours.filter(t => t != null && sales.every(sale => !sale.tourIds.includes(t.id!)));
        this.tours = [
          ...this.tours,
          ...this.selectedTours.filter(st => !this.tours.some(t => t.id === st.id))
        ];
        this.setupFilter();
      },
      error: () => this.tours = []
    });
  }

  get availableToursCount(): number {
    return this.tours.filter(t => !this.selectedTours.some(s => s.id === t.id)).length;
  }

  setupFilter() {
    this.filteredTours = this.tourForm.valueChanges.pipe(
      startWith(''),
      map(value => typeof value === 'string' ? this.filterTours(value) : this.tours)
    );
  }

  filterTours(value: string): Tour[] {
    const filter = value.toLowerCase();
    return this.tours.filter(tour => tour.name.toLowerCase().includes(filter)).filter(tour => !this.selectedTours.some(t => t.id == tour.id));
  }

  writeValue(value: Tour[]): void {
    this.selectedTours = value ? value.map(v => this.tours.find(t => t.id === v.id) || v) : [];
    this.tourForm.updateValueAndValidity({ onlySelf: true, emitEvent: true });
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  selectTour(event: MatAutocompleteSelectedEvent) {
    const tour: Tour = event.option.value;

    if (!this.selectedTours.some(t => t.id == tour.id)) {
        this.selectedTours = [...this.selectedTours, tour];
        this.propagateChanges();
    }

    this.tourForm.setValue('');
    this.tourInput.nativeElement.value = '';
  }

  removeTour(tour: Tour) {
    const i = this.selectedTours.findIndex(t => t.id === tour.id);
    if (i >= 0) {
      this.selectedTours = this.selectedTours.filter(t => t.id !== tour.id);
      this.propagateChanges();
      this.tourForm.setValue(this.tourForm.value);
    }
  }

  propagateChanges() {
    this.onChange(this.selectedTours);
    this.onTouched();
    this.parentControl.setValue(this.selectedTours);
    this.parentControl.updateValueAndValidity();
  }
}
