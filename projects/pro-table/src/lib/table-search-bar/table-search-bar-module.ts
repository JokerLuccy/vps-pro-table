import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { NzGridModule } from "ng-zorro-antd/grid";
import { TableSearchBarComponent } from "./table-search-bar.component";
import { NzSpaceModule } from "ng-zorro-antd/space";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    RouterModule,
    NzGridModule,
    ReactiveFormsModule,
    NzSpaceModule,
  ],
  declarations: [TableSearchBarComponent],
  providers: [],
  exports: [TableSearchBarComponent],
})
export class TableSearchBarModule {}
