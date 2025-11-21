import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; 
import { ProfilePageComponent } from './pages/profile-page/profile-page.component';
import { EditProfilePageComponent } from './pages/edit-profile-page/edit-profile-page.component';
import { ReactiveFormsModule } from '@angular/forms';  
import { TouristPreferencesComponent } from './tourist-preferences/tourist-preferences.component';
import { TouristPreferencesFormComponent } from './tourist-preferences-form/tourist-preferences-form.component';



@NgModule({
  declarations: [    
    ProfilePageComponent,
    EditProfilePageComponent,
    TouristPreferencesComponent,
    TouristPreferencesFormComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule
  ]
})
export class StakeholdersModule { }
