import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; 
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Club komponente
import { ClubListComponent } from './components/club-list/club-list.component';
import { ClubFormComponent } from './components/club-form/club-form.component';

// Stranice profila
import { ProfilePageComponent } from './pages/profile-page/profile-page.component';
import { EditProfilePageComponent } from './pages/edit-profile-page/edit-profile-page.component';

// Rating funkcionalnosti
import { RatingsComponent } from './components/ratings/ratings.component';
import { RatingFormComponent } from './components/rating-form/rating-form.component';

import { TouristPreferencesComponent } from './components/tourist-preferences/tourist-preferences.component';
import { TouristPreferencesFormComponent } from './components/tourist-preferences-form/tourist-preferences-form.component';
import { TourAuthoringModule } from '../tour-authoring/tour-authoring.module';
import { DiaryListComponent } from './components/diary-list/diary-list.component';
import { DiaryFormComponent } from './components/diary-form/diary-form.component';
import { DiaryDetailsComponent } from './components/diary-details/diary-details.component';

@NgModule({
  declarations: [    
    ClubListComponent,
    ClubFormComponent,
    ProfilePageComponent,
    EditProfilePageComponent,
    RatingsComponent,
    RatingFormComponent,
    TouristPreferencesComponent,
    TouristPreferencesFormComponent,
    DiaryListComponent,
    DiaryFormComponent,
    DiaryDetailsComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    TourAuthoringModule,
    RouterModule.forChild([
      { path: '', component: ClubListComponent },
      { path: 'new', component: ClubFormComponent },
      { path: 'edit/:id', component: ClubFormComponent }
    ])
  ],
  exports: [
    ProfilePageComponent,
    EditProfilePageComponent,
    RatingsComponent,
    RatingFormComponent,
    DiaryListComponent,
    DiaryFormComponent,
    DiaryDetailsComponent
  ]
})
export class StakeholdersModule { }
