import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TouristEquipmentComponent } from './components/tourist-equipment/tourist-equipment.component';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { SessionViewComponent } from './components/session-view/session-view.component';
import { KeypointInfoComponent } from './components/keypoint-info/keypoint-info.component';
import { TourProblemCommentsComponent } from './components/tour-problem-comments/tour-problem-comments.component';
import { AiChatbotComponent } from './components/ai-chatbot/ai-chatbot.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

const routes: Routes = [
  { path: 'tourist-equipment', component: TouristEquipmentComponent },
  { path: 'session/:tourId', component: SessionViewComponent }
];

@NgModule({
  declarations: [
    TouristEquipmentComponent,
    SessionViewComponent,
    KeypointInfoComponent,
    TourProblemCommentsComponent,
    AiChatbotComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    SharedModule
  ],
  exports: [
    TouristEquipmentComponent,
    SessionViewComponent,
    KeypointInfoComponent,
    TourProblemCommentsComponent,
    AiChatbotComponent
  ]
})

export class TourExecutionModule { }
