import { Routes, RouterModule } from "@angular/router";
import { MyToursComponent } from "./models/my-tours/my-tours.component";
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
