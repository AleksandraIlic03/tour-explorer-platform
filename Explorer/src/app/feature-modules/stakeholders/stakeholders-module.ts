import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; 
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';

// Club komponente
import { ClubListComponent } from './club-list/club-list.component';
import { ClubFormComponent } from './club-form/club-form.component';
import { ClubDetailsComponent } from './club-details/club-details.component';
import { ClubInviteDialogComponent } from './club-invite-dialog/club-invite-dialog.component';
import { ClubMembersDialogComponent } from './club-members-dialog/club-members-dialog.component';
import { ClubPendingRequestsDialogComponent } from './club-pending-requests-dialog/club-pending-requests-dialog.component';

// Stranice profila
import { ProfilePageComponent } from './user-profile/profile-page/profile-page.component';
import { EditProfilePageComponent } from './user-profile/edit-profile-page/edit-profile-page.component';

// Rating funkcionalnosti
import { RatingsComponent } from './ratings/ratings.component';
import { RatingFormComponent } from './rating-form/rating-form.component';

import { TouristPreferencesComponent } from './tourist-preferences/tourist-preferences.component';
import { TouristPreferencesFormComponent } from './tourist-preferences-form/tourist-preferences-form.component';
import { TourAuthoringModule } from '../tour-authoring/tour-authoring.module';
import { DiaryListComponent } from './diary-list/diary-list.component';
import { DiaryFormComponent } from './diary-form/diary-form.component';
import { DiaryDetailsComponent } from './diary-details/diary-details.component';

@NgModule({
  declarations: [    
    ClubListComponent,
    ClubFormComponent,
    ClubDetailsComponent,
    ClubInviteDialogComponent,
    ClubMembersDialogComponent,
    ClubPendingRequestsDialogComponent,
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
    MaterialModule,
    TourAuthoringModule,
    RouterModule.forChild([
      { path: '', component: ClubListComponent },
      { path: 'new', component: ClubFormComponent },
      { path: 'details/:id', component: ClubDetailsComponent },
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
