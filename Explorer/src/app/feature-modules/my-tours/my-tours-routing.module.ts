import { Routes, RouterModule } from "@angular/router";
import { MyToursComponent } from "./my-tours.component";
import { NgModule } from "@angular/core";

const routes: Routes = [
  {
    path: '',
    component: MyToursComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MyToursRoutingModule {}
