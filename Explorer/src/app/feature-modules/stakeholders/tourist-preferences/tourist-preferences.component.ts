import { Component, OnInit } from '@angular/core';
import { TouristPreferencesService, TouristPreferences } from './tourist-preferences.service';
import { TouristPreferencesFormComponent } from '../tourist-preferences-form/tourist-preferences-form.component';

@Component({
  selector: 'xp-tourist-preferences',
  templateUrl: './tourist-preferences.component.html',
  styleUrls: ['./tourist-preferences.component.css']
})
export class TouristPreferencesComponent implements OnInit {
  preferences: TouristPreferences | null = null;
  loading = true;
  error = '';
  showForm = false;
  formMode: 'edit' | 'create' = 'create';

  transportationTypes = ['Walking', 'Bicycle', 'Car', 'Boat'];
  difficultyMap = ['Easy', 'Medium', 'Hard'];

  constructor(private service: TouristPreferencesService) {}

  ngOnInit(): void {
    this.service.getPreferences().subscribe({
      next: (data) => {
        if (data === null) {
          // Nema preference, prikaži dugme za kreiranje
          this.preferences = null;
          this.loading = false;
        } else {
          // Map preferredDifficulty broj u string
          this.preferences = {
            ...data,
            preferredDifficulty: this.difficultyMap[Number(data.preferredDifficulty)] as 'Easy' | 'Medium' | 'Hard'
          };
          this.loading = false;
        }
      },
      error: (err) => {
        this.error = 'Error loading preferences.';
        this.loading = false;
      }
    });
  }

  onEdit() {
    this.formMode = 'edit';
    this.showForm = true;
  }

  onCreate() {
    this.formMode = 'create';
    this.showForm = true;
  }

  onDelete() {
    if (confirm('Are you sure you want to delete your preferences?')) {
      this.service.deletePreferences().subscribe({
        next: () => {
          this.preferences = null;
          this.showForm = false;
          this.ngOnInit();
        },
        error: () => {
          this.error = 'Error deleting preferences.';
        }
      });
    }
  }

  onFormSubmit(updated: any) {
    const mapResponse = (data: any): TouristPreferences => ({
      userId: data.UserId ?? data.userId,
      preferredDifficulty: this.difficultyMap[Number(data.PreferredDifficulty ?? data.preferredDifficulty)] as 'Easy' | 'Medium' | 'Hard',
      transportationRatings: data.TransportationRatings ?? data.transportationRatings,
      preferredTags: data.PreferredTags ?? data.preferredTags
    });
    if (this.formMode === 'edit') {
      this.service.updatePreferences(updated).subscribe({
        next: (data) => {
          this.preferences = mapResponse(data);
          this.showForm = false;
        },
        error: () => {
          this.error = 'Error updating preferences.';
        }
      });
    } else {
      this.service.createPreferences(updated).subscribe({
        next: (data) => {
          this.preferences = mapResponse(data);
          this.showForm = false;
        },
        error: () => {
          this.error = 'Error creating preferences.';
        }
      });
    }
  }

  onFormCancel() {
    this.showForm = false;
  }
}

