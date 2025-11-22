import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; 
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Stranice profila
import { ProfilePageComponent } from './pages/profile-page/profile-page.component';
import { EditProfilePageComponent } from './pages/edit-profile-page/edit-profile-page.component';

// Rating funkcionalnosti
import { RatingsComponent } from './ratings/ratings.component';
import { RatingFormComponent } from './rating-form/rating-form.component';

@NgModule({
  declarations: [    
    ProfilePageComponent,
    EditProfilePageComponent,
    RatingsComponent,
    RatingFormComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule
  ],
  exports: [
    ProfilePageComponent,
    EditProfilePageComponent,
    RatingsComponent,
    RatingFormComponent
  ]
})
export class StakeholdersModule { }
