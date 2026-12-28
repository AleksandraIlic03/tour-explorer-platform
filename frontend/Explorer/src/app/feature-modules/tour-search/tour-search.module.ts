import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
// import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { TourSearchComponent } from './tour-search.component';
import { TourAuthoringModule } from '../tour-authoring/tour-authoring.module';

/* const routes: Routes = [
  { path: '', component: TourSearchComponent }
]; */

@NgModule({
  declarations: [
    TourSearchComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    // RouterModule.forChild(routes),
    SharedModule,
    TourAuthoringModule
  ],
  exports: [
    TourSearchComponent
  ]
})
export class TourSearchModule { }

