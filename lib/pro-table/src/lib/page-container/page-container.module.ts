import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { NzCardModule } from "ng-zorro-antd/card";
import { PageContainerComponent } from "./page-container.component";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    RouterModule,
    NzCardModule,
    ReactiveFormsModule,
  ],
  declarations: [PageContainerComponent],
  providers: [],
  exports: [PageContainerComponent],
})
export class PageContainerModule {}
