import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; 
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';

// Club komponente
import { ClubListComponent } from './components/club-list/club-list.component';
import { ClubFormComponent } from './components/club-form/club-form.component';
import { ClubDetailsComponent } from './club-details/club-details.component';
import { ClubInviteDialogComponent } from './club-invite-dialog/club-invite-dialog.component';
import { ClubMembersDialogComponent } from './club-members-dialog/club-members-dialog.component';
import { ClubPendingRequestsDialogComponent } from './club-pending-requests-dialog/club-pending-requests-dialog.component';
import { ClubMessagesComponent } from './components/club-messages/club-messages.component';

// Stranice profila
import { AllProfilesComponent } from './user-profile/all-profiles/all-profiles.component';
import { ProfilePageComponent } from './user-profile/profile-page/profile-page.component';
import { EditProfilePageComponent } from './user-profile/edit-profile-page/edit-profile-page.component';

// Messages komponente
import { MessagesViewComponent } from './components/messages-view/messages-view.component';

// Rating funkcionalnosti
import { RatingsComponent } from './components/ratings/ratings.component';
import { RatingFormComponent } from './components/rating-form/rating-form.component';

import { TouristPreferencesComponent } from './components/tourist-preferences/tourist-preferences.component';
import { TouristPreferencesFormComponent } from './components/tourist-preferences-form/tourist-preferences-form.component';
import { TourAuthoringModule } from '../tour-authoring/tour-authoring.module';
import { DiaryListComponent } from './components/diary-list/diary-list.component';
import { DiaryFormComponent } from './components/diary-form/diary-form.component';
import { DiaryDetailsComponent } from './components/diary-details/diary-details.component';
import { FollowModalComponent } from './user-profile/follow-modal/follow-modal.component';
import { PremiumComponent } from './components/premium-details/premium-details.component';
import { BadgeBrowserComponent } from './components/badge-browser/badge-browser.component';

@NgModule({
  declarations: [    
    ClubListComponent,
    ClubFormComponent,
    ClubDetailsComponent,
    ClubInviteDialogComponent,
    ClubMembersDialogComponent,
    ClubPendingRequestsDialogComponent,
    ClubMessagesComponent,
    ProfilePageComponent,
    EditProfilePageComponent,
    AllProfilesComponent,
    MessagesViewComponent,
    RatingsComponent,
    RatingFormComponent,
    TouristPreferencesComponent,
    TouristPreferencesFormComponent,
    DiaryListComponent,
    DiaryFormComponent,
    DiaryDetailsComponent,
    FollowModalComponent,
    PremiumComponent,
    BadgeBrowserComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    MaterialModule,
    TourAuthoringModule,
    MatTableModule,
    MatPaginatorModule,
    RouterModule.forChild([
      { path: '', component: ClubListComponent },
      { path: 'new', component: ClubFormComponent },
      { path: 'details/:id', component: ClubDetailsComponent },
      { path: 'details/:id/messages', component: ClubMessagesComponent },
      { path: 'edit/:id', component: ClubFormComponent },
      { path: 'messages/:userId', component: MessagesViewComponent }
    ])
  ],
  exports: [
    ProfilePageComponent,
    EditProfilePageComponent,
    RatingsComponent,
    RatingFormComponent,
    DiaryListComponent,
    DiaryFormComponent,
    DiaryDetailsComponent,
    PremiumComponent
  ]
})
export class StakeholdersModule { }
