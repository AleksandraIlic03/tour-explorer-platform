import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { TourMapRoutingModule } from './tour-map-routing.module';
import { MapPageComponent } from './components/map-page/map-page.component';


@NgModule({
  declarations: [MapPageComponent],
  imports: [
    CommonModule,
    TourMapRoutingModule,
    SharedModule
  ]
})
export class TourMapModule { }