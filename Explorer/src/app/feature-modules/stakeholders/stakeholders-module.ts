import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { TouristPreferencesComponent } from './tourist-preferences/tourist-preferences.component';
import { TouristPreferencesFormComponent } from './tourist-preferences-form/tourist-preferences-form.component';



@NgModule({
  declarations: [
    TouristPreferencesComponent,
    TouristPreferencesFormComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule
  ]
})
export class StakeholdersModule { }
