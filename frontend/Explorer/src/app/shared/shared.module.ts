import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapComponent } from './map/map.component';
import { FormsModule } from '@angular/forms';
import { TourCardComponent } from './tour-card/tour-card.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    MapComponent,
    TourCardComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule,
    RouterModule
  ],
  exports: [MapComponent, FormsModule, TourCardComponent, CommonModule, MaterialModule]
})
export class SharedModule { }
