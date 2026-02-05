import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourFormComponent } from './components/tour-form/tour-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToursComponent } from './components/tours/tours.component';
import { MatSelectModule } from '@angular/material/select';
import { TagSelectorComponent } from './components/tag-selector/tag-selector.component';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { KeyPointFormComponent } from './components/key-point-form/key-point-form.component';
import { KeyPointListComponent } from './components/key-point-list/key-point-list.component';
import { TourEditComponent } from './components/tour-edit/tour-edit.component';
import { TourCreateComponent } from './components/tour-create/tour-create.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SharedModule } from 'src/app/shared/shared.module';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { TourSaleComponent } from './components/tour-sales/tour-sales.component';
import { TourSaleFormComponent } from './components/tour-sale-form/tour-sale-form.component';
import { TourSaleCreateComponent } from './components/tour-sale-create/tour-sale-create.component';
import { TourSelectorComponent } from './components/tour-selector/tour-selector.component';
import { MatNativeDateModule } from '@angular/material/core';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { TourSaleEditComponent } from './components/tour-sale-edit/tour-sale-edit.component';
import { AiChatbotComponent } from './ai-chatbot/ai-chatbot.component';
import { AuthorAnalyticsComponent } from './components/author-analytics/author-analytics.component';
import { SponsorshipPurchaseComponent } from './components/sponsorship-purchase/sponsorship-purchase.component';
import { NgChartsModule } from 'ng2-charts';


@NgModule({
  declarations: [
    TourFormComponent,
    ToursComponent,
    TagSelectorComponent,
    KeyPointFormComponent,
    KeyPointListComponent,
    TourEditComponent,
    TourCreateComponent,

    TourSaleComponent,
    TourSaleFormComponent,
    TourSaleCreateComponent,
    TourSelectorComponent,
    TourSaleEditComponent,
    AiChatbotComponent,
    AuthorAnalyticsComponent,
    SponsorshipPurchaseComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatChipsModule,
    MatFormFieldModule,
    MatAutocompleteModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatTabsModule,
    FormsModule,
    DragDropModule,
    MatProgressSpinnerModule,
    SharedModule,
    MatCheckboxModule,
    MatNativeDateModule,
    MatMomentDateModule,
    NgChartsModule
  ],
  exports: [
    ToursComponent,
    TourFormComponent,
    TourSaleFormComponent,
    TagSelectorComponent,
    TourSelectorComponent
  ]
})
export class TourAuthoringModule { }
