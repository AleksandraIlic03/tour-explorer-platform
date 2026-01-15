import { Component, ElementRef, forwardRef, OnInit, ViewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormControl } from '@angular/forms';
import { Observable, map, startWith } from 'rxjs';
import { MatAutocompleteSelectedEvent, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { TourAuthoringService } from '../../services/tour-authoring.service';

@Component({
  selector: 'xp-tag-selector',
  templateUrl: './tag-selector.component.html',
  styleUrls: ['./tag-selector.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TagSelectorComponent),
      multi: true
    }
  ]
})
export class TagSelectorComponent implements OnInit, ControlValueAccessor {
  @ViewChild('tagInput') tagInput!: ElementRef<HTMLInputElement>;
  @ViewChild(MatAutocompleteTrigger) autocompleteTrigger!: MatAutocompleteTrigger;

  tags: string[] = [];
  selectedTags: string[] = [];

  tagForm = new FormControl('');
  filteredTags!: Observable<string[]>;

  separatorKeys = [13, 188]; // enter, comma

  private onChange = (value: any) => {};
  private onTouched = () => {};

  constructor(private service: TourAuthoringService) { }

  ngOnInit(): void {
    this.service.getTourTags().subscribe({
      next: (tags) => {
        this.tags = tags;
        this.setupFilter();
      },
      // Fallback to empty array if API fails (e.g., 403 Forbidden)
      error: () => {
        this.tags = [];
        this.setupFilter();
      }
    });
  }

  setupFilter() {
    this.filteredTags = this.tagForm.valueChanges.pipe(
      startWith(''),
      map(value => this.filterTags(value || ''))
    );
  }

  filterTags(value: string): string[] {
    const filter = value.toLowerCase();
    return this.tags.filter(tag => tag.toLowerCase().includes(filter)).filter(tag => !this.selectedTags.includes(tag));
  }

  writeValue(value: string[]): void {
    this.selectedTags = value || [];
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  private formatTag(raw: string): string {
    if (!raw) return '';
    raw = raw.trim().toLowerCase();
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  selectTag(event: MatAutocompleteSelectedEvent) {
    const value = this.formatTag(event.option.value);

    if (!this.selectedTags.includes(value)) {
        this.selectedTags.push(value);
        this.propagateChanges();
    }

    this.tagForm.setValue('');
    this.tagInput.nativeElement.value = '';
  }

  addFromInput(event: any) {
    if (this.autocompleteTrigger?.activeOption) {  // Prevent new tag creation when autocomplete option is selected via keyboard
      event.chipInput!.clear();
      this.tagForm.setValue('');
      return;
    }

    const raw = event.value?.trim();
    if (!raw) return;

    const name = this.formatTag(raw);

    if (!this.selectedTags.includes(name)) {
        this.selectedTags.push(name);
        this.propagateChanges();
    }

    event.chipInput!.clear();
    this.tagForm.setValue('');
  }

  removeTag(tag: string) {
    const i = this.selectedTags.indexOf(tag);
    if (i >= 0) {
      this.selectedTags.splice(i, 1);
      this.propagateChanges();
      this.tagForm.setValue(this.tagForm.value);
    }
  }

  propagateChanges() {
    this.onChange(this.selectedTags);
    this.onTouched();
  }
}
