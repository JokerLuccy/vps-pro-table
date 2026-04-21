import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { NzGridModule } from "ng-zorro-antd/grid";
import { NzIconModule } from "ng-zorro-antd/icon";
import { NzInputModule } from "ng-zorro-antd/input";
import { NzPopoverModule } from "ng-zorro-antd/popover";
import { PlateInputComponent } from "./plate-input.component";
import { TrimInputModule } from "../directives/trim-input.module";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NzGridModule,
    NzInputModule,
    NzPopoverModule,
    NzIconModule,
    TrimInputModule,
  ],
  declarations: [PlateInputComponent],
  providers: [],
  exports: [PlateInputComponent],
})
export class PlateInputModule {}
