import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourRequestListComponent } from 'src/app/feature-modules/tour-request/components/tour-request-list/tour-request-list.component';
import { TourRequestFormComponent } from 'src/app/feature-modules/tour-request/components/tour-request-form/tour-request-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { TourAuthoringModule } from 'src/app/feature-modules/tour-authoring/tour-authoring.module';
import { AuthorTourRequestListComponent } from './components/author-tour-request-list/author-tour-request-list.component';
import { MatPaginatorModule } from '@angular/material/paginator';

@NgModule({
  declarations: [
    TourRequestListComponent,
    TourRequestFormComponent,
    AuthorTourRequestListComponent   
  ],
  imports: [
    CommonModule,
    MaterialModule,
    MatPaginatorModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
    TourAuthoringModule
  ],
  exports: [
    TourRequestListComponent,
    TourRequestFormComponent,
    AuthorTourRequestListComponent   
  ]
})
export class TourRequestModule { }