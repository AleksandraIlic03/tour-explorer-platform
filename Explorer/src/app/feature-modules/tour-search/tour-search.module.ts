import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { TourSearchComponent } from './tour-search.component';

const routes: Routes = [
  { path: '', component: TourSearchComponent }
];

@NgModule({
  declarations: [
    TourSearchComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
    SharedModule
  ],
  exports: [
    TourSearchComponent
  ]
})
export class TourSearchModule { }

