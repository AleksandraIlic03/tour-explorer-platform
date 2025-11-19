import { Component, OnInit } from '@angular/core';
import { TouristPreferencesService, TouristPreferences } from './tourist-preferences.service';

@Component({
  selector: 'xp-tourist-preferences',
  templateUrl: './tourist-preferences.component.html',
  styleUrls: ['./tourist-preferences.component.css']
})
export class TouristPreferencesComponent implements OnInit {
  preferences: TouristPreferences | null = null;
  loading = true;
  error = '';

  transportationTypes = ['Walking', 'Bicycle', 'Car', 'Boat'];
  difficultyMap = ['Easy', 'Medium', 'Hard'];

  constructor(private service: TouristPreferencesService) {}

  ngOnInit(): void {
    this.service.getPreferences().subscribe({
      next: (data) => {
        // Map preferredDifficulty broj u string
        this.preferences = {
          ...data,
          preferredDifficulty: this.difficultyMap[Number(data.preferredDifficulty)] as 'Easy' | 'Medium' | 'Hard'
        };
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Greška pri učitavanju preferenci.';
        this.loading = false;
      }
    });
  }
}

