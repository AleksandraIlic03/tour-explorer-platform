import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { TourProblemListComponent } from './tour-problem-list/tour-problem-list.component';
import { TourProblemFormComponent } from './tour-problem-form/tour-problem-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';

const routes: Routes = [
  {
    path: '',
    component: TourProblemListComponent
  },
  {
    path: 'form',
    component: TourProblemFormComponent
  },
  {
    path: 'form/:id',
    component: TourProblemFormComponent
  }
];

@NgModule({
  declarations: [
    TourProblemListComponent,
    TourProblemFormComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule
  ]
})
export class TourProblemModule { }
